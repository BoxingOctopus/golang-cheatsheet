package conc

import (
	"context"
	"errors"
	"fmt"
	"runtime"
	"sync"
	"sync/atomic"
	"testing"
	"testing/synctest"
	"time"

	"golang.org/x/sync/errgroup"
)

func Example_waitgroup() {
	//show:waitgroup
	var wg sync.WaitGroup
	results := make([]int, 3)
	for i := range results {
		wg.Go(func() { // Go 1.25+: Add(1), go, and defer Done() in one
			results[i] = i * i // each goroutine owns its own index
		})
	}
	wg.Wait()
	fmt.Println(results)
	// Output: [0 1 4]
	//show:end
}

func Example_unbuffered() {
	//show:unbuffered
	ch := make(chan string)
	go func() {
		ch <- "ping" // blocks until someone receives
	}()
	fmt.Println(<-ch) // blocks until someone sends
	// Output: ping
	//show:end
}

func Example_buffered() {
	//show:buffered
	ch := make(chan int, 2)
	ch <- 1 // room in the buffer: doesn't block
	ch <- 2
	// ch <- 3 would block here until something is received
	close(ch) // the sender closes, never the receiver

	for v := range ch { // drains, then stops once closed
		fmt.Println(v)
	}
	v, ok := <-ch // closed and empty: zero value, false
	fmt.Println(v, ok)
	// Output:
	// 1
	// 2
	// 0 false
	//show:end
}

//show:direction

func produce(out chan<- int) { // send-only
	defer close(out)
	for i := range 3 {
		out <- i
	}
}

func consume(in <-chan int) (sum int) { // receive-only
	for v := range in {
		sum += v
	}
	return sum
}

//show:end

func Example_direction() {
	//show:direction
	ch := make(chan int)
	go produce(ch)
	fmt.Println(consume(ch))
	// Output: 3
	//show:end
}

func Example_select() {
	//show:select
	fast, slow := make(chan string), make(chan string)
	go func() { fast <- "fast" }()

	select { // waits for whichever is ready first
	case v := <-fast:
		fmt.Println("got", v)
	case v := <-slow:
		fmt.Println("got", v)
	case <-time.After(time.Second):
		fmt.Println("timed out")
	}
	// Output: got fast
	//show:end
}

func Example_trysend() {
	//show:trysend
	queue := make(chan int, 1)
	for job := range 2 {
		select {
		case queue <- job:
			fmt.Println("queued", job)
		default: // nothing ready: don't wait
			fmt.Println("full, dropped", job)
		}
	}
	// Output:
	// queued 0
	// full, dropped 1
	//show:end
}

//show:workerpool

func process(jobs []int, workers int) int {
	in, out := make(chan int), make(chan int)

	var wg sync.WaitGroup
	for range workers {
		wg.Go(func() {
			for j := range in {
				out <- j * j // the work
			}
		})
	}
	go func() { // feed, then tell the workers there's no more
		for _, j := range jobs {
			in <- j
		}
		close(in)
	}()
	go func() { wg.Wait(); close(out) }() // all workers done

	total := 0
	for r := range out {
		total += r
	}
	return total
}

//show:end

func Example_workerpool() {
	//show:workerpool
	fmt.Println(process([]int{1, 2, 3, 4}, runtime.NumCPU()))
	// Output: 30
	//show:end
}

//show:pipeline

func gen(ctx context.Context, nums ...int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for _, n := range nums {
			select {
			case out <- n:
			case <-ctx.Done(): // reader gave up: don't leak
				return
			}
		}
	}()
	return out
}

func square(ctx context.Context, in <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for n := range in {
			select {
			case out <- n * n:
			case <-ctx.Done():
				return
			}
		}
	}()
	return out
}

//show:end

func Example_pipeline() {
	//show:pipeline
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel() // stops every stage

	for v := range square(ctx, gen(ctx, 1, 2, 3)) {
		fmt.Print(v, " ")
	}
	// Output: 1 4 9
	//show:end
}

//show:context

func slowQuery(ctx context.Context) error { // ctx is always the first parameter
	select {
	case <-time.After(5 * time.Second): // pretend work
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

//show:end

func Example_context() {
	//show:context
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Millisecond)
	defer cancel() // always: releases the timer

	err := slowQuery(ctx)
	fmt.Println(err, errors.Is(err, context.DeadlineExceeded))
	// Output: context deadline exceeded true
	//show:end
}

func Example_cause() {
	//show:cause
	ctx, cancel := context.WithCancelCause(context.Background())
	cancel(errors.New("user hung up"))
	fmt.Println(ctx.Err(), "/", context.Cause(ctx))
	// Output: context canceled / user hung up
	//show:end
}

func Example_errgroup() {
	//show:errgroup
	// import "golang.org/x/sync/errgroup"
	g, ctx := errgroup.WithContext(context.Background())
	g.SetLimit(4) // at most 4 at a time

	for id := range 10 {
		g.Go(func() error {
			if id == 3 {
				return fmt.Errorf("task %d failed", id)
			}
			return ctx.Err() // canceled once any task fails
		})
	}
	err := g.Wait() // waits for all, returns the first error
	//show:end
	fmt.Println(err != nil)
	// Output: true
}

//show:mutex

type SafeMap struct {
	mu sync.RWMutex // guards m
	m  map[string]int
}

func (s *SafeMap) Get(k string) (int, bool) {
	s.mu.RLock() // many readers at once
	defer s.mu.RUnlock()
	v, ok := s.m[k]
	return v, ok
}

func (s *SafeMap) Add(k string, n int) {
	s.mu.Lock() // one writer, no readers
	defer s.mu.Unlock()
	if s.m == nil {
		s.m = map[string]int{}
	}
	s.m[k] += n
}

//show:end

func Example_mutex() {
	var s SafeMap
	s.Add("a", 2)
	fmt.Println(s.Get("a"))
	// Output: 2 true
}

func Example_atomic() {
	//show:atomic
	var hits atomic.Int64
	var wg sync.WaitGroup
	for range 1000 {
		wg.Go(func() { hits.Add(1) })
	}
	wg.Wait()
	fmt.Println(hits.Load())
	// Output: 1000
	//show:end
}

//show:once

var config = sync.OnceValue(func() string {
	fmt.Println("loading…") // runs once, on first use, however many callers
	return "ready"
})

//show:end

func Example_once() {
	//show:once
	fmt.Println(config())
	fmt.Println(config())
	// Output:
	// loading…
	// ready
	// ready
	//show:end
}

//show:ticker

func poll(ctx context.Context, every time.Duration, f func()) {
	t := time.NewTicker(every)
	defer t.Stop()
	for {
		select {
		case <-t.C:
			f()
		case <-ctx.Done():
			return
		}
	}
}

//show:end

//show:synctest

func TestPoll(t *testing.T) {
	synctest.Test(t, func(t *testing.T) { // fake clock inside the bubble
		ctx, cancel := context.WithTimeout(t.Context(), 210*time.Minute)
		defer cancel()

		n := 0
		poll(ctx, time.Hour, func() { n++ }) // returns instantly

		if n != 3 {
			t.Errorf("polled %d times, want 3", n)
		}
	})
}

//show:end
