package types

import (
	"cmp"
	"errors"
	"fmt"
	"io/fs"
	"math"
	"os"
	"strings"
	"time"
)

//show:structs

type User struct {
	ID    int
	Name  string
	email string // lowercase: private to this package
}

//show:end

func Example_structs() {
	//show:structs
	u := User{ID: 1, Name: "Ada"} // unset fields get zero values
	p := &u
	p.Name = "Ada L." // no -> needed: Go dereferences for you
	fmt.Printf("%v\n%+v\n", u, u)
	fmt.Println(u == User{1, "Ada L.", ""}) // comparable, field by field
	// Output:
	// {1 Ada L. }
	// {ID:1 Name:Ada L. email:}
	// true
	//show:end
}

//show:methods

type Counter struct{ n int }

func (c Counter) Value() int { return c.n } // value receiver: gets a copy
func (c *Counter) Inc()      { c.n++ }      // pointer receiver: can modify

//show:end

func Example_methods() {
	//show:methods
	var c Counter // zero value is ready to use
	c.Inc()       // shorthand for (&c).Inc()
	c.Inc()
	fmt.Println(c.Value())
	// Output: 2
	//show:end
}

//show:embedding

type Logger struct{ prefix string }

func (l Logger) Log(msg string) { fmt.Println(l.prefix + msg) }

type Server struct {
	Logger // embedded: its fields and methods are promoted
	Addr   string
}

//show:end

func Example_embedding() {
	//show:embedding
	s := Server{Logger{"[api] "}, ":8080"}
	s.Log("listening on " + s.Addr) // same as s.Logger.Log(…)
	// Output: [api] listening on :8080
	//show:end
}

//show:interfaces

type Shape interface {
	Area() float64
}

type Rect struct{ W, H float64 }
type Circle struct{ R float64 }

// No "implements": having the methods is enough.
func (r Rect) Area() float64   { return r.W * r.H }
func (c Circle) Area() float64 { return math.Pi * c.R * c.R }

var _ Shape = Rect{} // optional compile-time check

//show:end

func Example_interfaces() {
	//show:interfaces
	for _, s := range []Shape{Rect{3, 4}, Circle{1}} {
		fmt.Printf("%T %.2f\n", s, s.Area())
	}
	// Output:
	// types.Rect 12.00
	// types.Circle 3.14
	//show:end
}

//show:typeswitch

func describe(v any) string {
	switch v := v.(type) {
	case nil:
		return "nil"
	case int, int64:
		return fmt.Sprintf("integer %d", v)
	case string:
		return "string of length " + fmt.Sprint(len(v)) // v is a string here
	case error:
		return "error: " + v.Error()
	default:
		return fmt.Sprintf("some %T", v)
	}
}

//show:end

func Example_typeswitch() {
	//show:typeswitch
	fmt.Println(describe(7), "|", describe("hey"), "|", describe(2.5))

	var v any = "text"
	n, ok := v.(int) // type assertion; without ok it would panic
	fmt.Println(n, ok)
	// Output:
	// integer 7 | string of length 3 | some float64
	// 0 false
	//show:end
}

//show:enum

type Status int

const (
	Pending Status = iota
	Active
	Closed
)

func (s Status) String() string { // fmt.Stringer: used by Println, %v, %s
	return [...]string{"pending", "active", "closed"}[s]
}

//show:end

func Example_enum() {
	//show:enum
	fmt.Println(Active)
	fmt.Printf("%d %v\n", Closed, Closed)
	// Output:
	// active
	// 2 closed
	//show:end
}

//show:genericfunc

func Map[T, U any](in []T, f func(T) U) []U {
	out := make([]U, 0, len(in))
	for _, v := range in {
		out = append(out, f(v))
	}
	return out
}

type Number interface {
	~int | ~int64 | ~float64 // ~ also admits types built on these
}

func Sum[T Number](nums ...T) (total T) {
	for _, n := range nums {
		total += n
	}
	return total
}

//show:end

func Example_genericfunc() {
	//show:genericfunc
	fmt.Println(Map([]string{"go", "gopher"}, strings.ToUpper))
	fmt.Println(Sum(1, 2, 3), Sum(0.5, 0.25))
	// Output:
	// [GO GOPHER]
	// 6 0.75
	//show:end
}

//show:generictype

type Stack[T any] struct{ items []T }

func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }

func (s *Stack[T]) Pop() (T, bool) {
	var zero T
	if len(s.items) == 0 {
		return zero, false
	}
	last := len(s.items) - 1
	v := s.items[last]
	s.items = s.items[:last]
	return v, true
}

//show:end

func Example_generictype() {
	//show:generictype
	var s Stack[string]
	s.Push("a")
	s.Push("b")
	fmt.Println(s.Pop())
	// Output: b true
	//show:end
}

//show:genericmethod

type List[T any] []T

// The method has its own type parameter, U (Go 1.27+).
func (l List[T]) Map[U any](f func(T) U) List[U] {
	out := make(List[U], len(l))
	for i, v := range l {
		out[i] = f(v)
	}
	return out
}

//show:end

func Example_genericmethod() {
	//show:genericmethod
	words := List[string]{"go", "gopher"}
	fmt.Println(words.Map(func(s string) int { return len(s) }))
	// Output: [2 6]
	//show:end
}

//show:constraint

// cmp.Ordered covers everything that supports < and >.
func MaxBy[T any, K cmp.Ordered](items []T, key func(T) K) (best T) {
	for i, it := range items {
		if i == 0 || key(it) > key(best) {
			best = it
		}
	}
	return best
}

//show:end

func Example_constraint() {
	//show:constraint
	longest := MaxBy([]string{"go", "gopher", "gc"}, func(s string) int { return len(s) })
	fmt.Println(longest)
	// Output: gopher
	//show:end
}

//show:wrap

var ErrNotFound = errors.New("not found") // sentinel

func findUser(id int) error {
	// %w wraps: the message gets context, the cause stays findable.
	return fmt.Errorf("find user %d: %w", id, ErrNotFound)
}

//show:end

func Example_wrap() {
	//show:wrap
	err := findUser(7)
	fmt.Println(err)
	fmt.Println(errors.Is(err, ErrNotFound)) // searches the whole chain
	// Output:
	// find user 7: not found
	// true
	//show:end
}

//show:customerror

type ParseError struct {
	Line int
	Msg  string
}

func (e *ParseError) Error() string {
	return fmt.Sprintf("line %d: %s", e.Line, e.Msg)
}

//show:end

func Example_customerror() {
	//show:customerror
	err := fmt.Errorf("load config: %w", &ParseError{12, "unexpected }"})

	if pe, ok := errors.AsType[*ParseError](err); ok { // Go 1.26+
		fmt.Println("fix line", pe.Line)
	}

	var pe *ParseError // the older form of the same thing
	fmt.Println(errors.As(err, &pe), err)
	// Output:
	// fix line 12
	// true load config: line 12: unexpected }
	//show:end
}

func Example_join() {
	//show:join
	err := errors.Join(
		errors.New("name is required"),
		errors.New("age must be positive"),
	)
	fmt.Println(err) // errors.Join of only nils returns nil
	// Output:
	// name is required
	// age must be positive
	//show:end
}

func Example_fserror() {
	//show:fserror
	_, err := os.ReadFile("nope.txt")
	switch {
	case errors.Is(err, fs.ErrNotExist):
		fmt.Println("no such file, using defaults")
	case err != nil:
		fmt.Println("something worse:", err)
	}
	// Output: no such file, using defaults
	//show:end
}

//show:recover

func safely(f func()) (err error) {
	defer func() {
		if r := recover(); r != nil { // only works inside a deferred func
			err = fmt.Errorf("recovered: %v", r)
		}
	}()
	f()
	return nil
}

//show:end

func Example_recover() {
	//show:recover
	fmt.Println(safely(func() {
		var s []int
		_ = s[3]
	}))
	// Output: recovered: runtime error: index out of range [3] with length 0
	//show:end
}

//show:options

type Client struct {
	timeout time.Duration
	retries int
}

type Option func(*Client)

func WithTimeout(d time.Duration) Option { return func(c *Client) { c.timeout = d } }
func WithRetries(n int) Option           { return func(c *Client) { c.retries = n } }

func NewClient(opts ...Option) *Client {
	c := &Client{timeout: 10 * time.Second, retries: 3} // defaults
	for _, opt := range opts {
		opt(c)
	}
	return c
}

//show:end

func Example_options() {
	//show:options
	c := NewClient(WithTimeout(2 * time.Second))
	fmt.Println(c.timeout, c.retries)
	// Output: 2s 3
	//show:end
}
