import Scheduler from '#lib/diagrams/Scheduler.svelte';
import Unbuffered from '#lib/diagrams/Unbuffered.svelte';
import Buffered from '#lib/diagrams/Buffered.svelte';
import WorkerPool from '#lib/diagrams/WorkerPool.svelte';
import ContextTree from '#lib/diagrams/ContextTree.svelte';
import ChanOrMutex from '#lib/diagrams/ChanOrMutex.svelte';

/** @type {import('#lib/types.js').Guide} */
export const guide = {
	title: 'Concurrency',
	eyebrow: 'go func() and what comes after',
	lede: 'Starting a goroutine is easy. This page is mostly about stopping them, waiting for them and collecting what they did.',
	description: 'Go goroutines, channels, select, worker pools, pipelines, context, mutexes and atomics, with diagrams and tested samples.',
	gopher: 'motorcycle',
	sections: [
		{
			id: 'goroutines', nav: 'Goroutines', title: 'Goroutines',
			blocks: [
				{ cards: [{ title: 'Start some, wait for all', note: 'When <code>main</code> returns the program ends, whatever other goroutines are doing. So wait.', sample: 'conc/waitgroup', wide: true }] },
				{ diagrams: [Scheduler], text: 'scheduler goroutine thread processor g m p gomaxprocs work stealing parked' },
				{ callout: { kind: 'tip', title: 'Before you type go', html: 'Know how that goroutine will end. If it can block forever on a channel nobody reads, it leaks. Go 1.27 has a <code>goroutineleak</code> profile that finds many of these.' } }
			]
		},
		{
			id: 'channels', nav: 'Channels', title: 'Channels',
			blocks: [
				{ diagrams: [Unbuffered, Buffered], text: 'unbuffered buffered channel handshake queue sender receiver' },
				{ cards: [
					{ title: 'Unbuffered', sample: 'conc/unbuffered' },
					{ title: 'Buffered, close and range', sample: 'conc/buffered' },
					{ title: 'Directions', note: 'Say in the signature who sends and who receives. The compiler enforces it.', sample: 'conc/direction', wide: true }
				] },
				{ table: { heads: ['Operation', 'nil channel', 'Open', 'Closed'], rows: [
					['ch <- v', 'Blocks forever', 'Waits for a receiver or buffer space', '<strong class="text-warn">Panics</strong>'],
					['v, ok := <-ch', 'Blocks forever', 'Waits for a value, <code>ok</code> is true', 'What’s left in the buffer, then the zero value and <code>false</code>'],
					['close(ch)', '<strong class="text-warn">Panics</strong>', 'Closes it, and every waiting receiver wakes up', '<strong class="text-warn">Panics</strong>'],
					['len(ch), cap(ch)', '0, 0', 'Queued values, buffer size', 'Queued values, buffer size']
				] } }
			]
		},
		{
			id: 'select', nav: 'select', title: 'select',
			blocks: [{ cards: [
				{ title: 'First one wins', note: 'If several are ready, one is picked at random.', sample: 'conc/select' },
				{ title: 'Don’t wait at all', sample: 'conc/trysend' }
			] }]
		},
		{
			id: 'patterns', nav: 'Patterns', title: 'Pools & Pipelines',
			blocks: [
				{ diagrams: [WorkerPool], text: 'worker pool fan out fan in jobs channel close' },
				{ cards: [
					{ title: 'Worker pool', sample: 'conc/workerpool' },
					{ title: 'Pipeline', sample: 'conc/pipeline' },
					{ title: 'errgroup: concurrency with errors', note: 'The first failure cancels <code>ctx</code> for the rest. From <code>golang.org/x/sync</code>, and usually simpler than a hand-made pool.', sample: 'conc/errgroup', wide: true }
				] }
			]
		},
		{
			id: 'context', nav: 'Context', title: 'Context',
			intro: 'Carries deadlines and cancellation through a call tree. Pass it along, don’t keep it in a struct.',
			blocks: [
				{ cards: [
					{ title: 'Timeouts', sample: 'conc/context' },
					{ title: 'Why was it canceled?', sample: 'conc/cause' }
				] },
				{ diagrams: [ContextTree, ChanOrMutex], text: 'context tree cancellation parent child which tool channel mutex atomic waitgroup' },
				{ table: { heads: ['Function', 'Gives you'], rows: [
					['context.Background()', 'The root, for <code>main</code> and setup code'],
					['context.TODO()', 'A placeholder until you plumb the real one through'],
					['context.WithCancel(parent)', 'A copy you stop by calling <code>cancel()</code>'],
					['context.WithTimeout(parent, d)', 'A copy that stops itself after d'],
					['context.WithDeadline(parent, t)', 'A copy that stops at a point in time'],
					['context.WithoutCancel(parent)', 'Keeps the values, drops the cancellation. For work that outlives a request'],
					['context.WithValue(parent, key, v)', 'Request-scoped data such as a trace ID. Not for ordinary parameters'],
					['context.AfterFunc(ctx, f)', 'Runs f in its own goroutine once ctx is done']
				] } }
			]
		},
		{
			id: 'shared', nav: 'Shared State', title: 'Mutexes & Friends',
			blocks: [
				{ cards: [
					{ title: 'Guard a map with a mutex', note: 'Use a plain <code>sync.Mutex</code> until you’ve measured that readers get in each other’s way.', sample: 'conc/mutex' },
					{ title: 'Atomic counters', sample: 'conc/atomic' },
					{ title: 'Do it once', sample: 'conc/once' }
				] },
				{ table: { heads: ['Type', 'Use it for'], rows: [
					['sync.Mutex', 'One goroutine at a time'],
					['sync.RWMutex', 'Many readers or one writer'],
					['sync.WaitGroup', 'Waiting for a set of goroutines'],
					['sync.OnceValue(f)', 'Lazy setup that runs a single time'],
					['sync.Pool', 'Reusing short-lived buffers to ease garbage collection'],
					['sync.Map', 'Keys written once and read often, or goroutines on separate keys. Otherwise a map and a mutex'],
					['atomic.Int64, atomic.Pointer[T]', 'A single value, no lock']
				] } },
				{ callout: { kind: 'warn', title: 'Always run your tests with -race', html: 'A data race can corrupt memory, not just hand you a stale value. <code>go test -race ./...</code> reports the ones your tests actually hit, with both stack traces.' } }
			]
		},
		{
			id: 'time', nav: 'Timers & Tests', title: 'Timers, and Testing Them',
			blocks: [{ cards: [
				{ title: 'Do something every so often', sample: 'conc/ticker' },
				{ title: 'Test it without waiting', note: 'In a <code>testing/synctest</code> bubble the clock jumps ahead whenever every goroutine is blocked. Three and a half hours pass in no time.', sample: 'conc/synctest' }
			] }]
		}
	]
};
