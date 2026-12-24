package basics

import (
	"errors"
	"fmt"
	"iter"
	"maps"
	"os"
	"slices"
	"strconv"
	"strings"
	"unicode/utf8"
)

func Example_variables() {
	//show:variables
	var a int         // zero value: 0
	var b = 42        // type inferred: int
	c := "short form" // only inside functions
	x, y := 1, 2      // several at once
	x, y = y, x       // swap
	var p, q float64  // both 0
	fmt.Println(a, b, c, x, y, p, q)
	// Output: 0 42 short form 2 1 0 0
	//show:end
}

//show:constants

const Pi = 3.14159 // untyped: adapts to its context

const (
	KB = 1 << (10 * (iota + 1)) // 1 << 10
	MB                          // 1 << 20
	GB                          // 1 << 30
)

//show:end

func Example_constants() {
	fmt.Println(Pi, KB, MB, GB)
	// Output: 3.14159 1024 1048576 1073741824
}

func Example_conversions() {
	//show:conversions
	i := 65
	f := float64(i) / 2 // no implicit conversion, ever
	s := string(rune(i))
	n, err := strconv.Atoi("123")
	t := strconv.Itoa(i)
	fmt.Println(f, s, n, err, t+"!")
	// Output: 32.5 A 123 <nil> 65!
	//show:end
}

func Example_newExpr() {
	//show:newexpr
	n := 41
	p := &n // pointer to n
	*p++    // write through it

	q := new(30) // pointer to a fresh int holding 30 (Go 1.26+)
	fmt.Println(n, *q)
	// Output: 42 30
	//show:end
}

func Example_if() {
	//show:if
	if n, err := strconv.Atoi("7"); err != nil {
		fmt.Println("bad number:", err)
	} else if n%2 == 0 {
		fmt.Println(n, "is even")
	} else {
		fmt.Println(n, "is odd") // n and err only live in the if/else
	}
	// Output: 7 is odd
	//show:end
}

func Example_for() {
	//show:for
	for i := 0; i < 3; i++ { // classic
		fmt.Print(i, " ")
	}
	for i := range 3 { // over an integer
		fmt.Print(i, " ")
	}
	n := 1
	for n < 100 { // "while"
		n *= 2
	}
	for { // forever
		break
	}
	for i, r := range "Gö!" { // byte index, rune
		fmt.Print(i, string(r), " ")
	}
	fmt.Println(n)
	// Output: 0 1 2 0 1 2 0G 1ö 3! 128
	//show:end
}

func Example_labels() {
	//show:labels
	grid := [][]int{{1, 2}, {3, 0}, {5, 6}}
search:
	for y, row := range grid {
		for x, v := range row {
			if v == 0 {
				fmt.Println("zero at", x, y)
				break search // leaves both loops
			}
		}
	}
	// Output: zero at 1 1
	//show:end
}

func Example_switch() {
	//show:switch
	size := 42
	switch { // no expression: a tidy if/else chain
	case size < 10:
		fmt.Println("small")
	case size < 100:
		fmt.Println("medium") // no fallthrough unless you ask
	default:
		fmt.Println("large")
	}

	switch day := "sat"; day {
	case "sat", "sun":
		fmt.Println("weekend")
	}
	// Output:
	// medium
	// weekend
	//show:end
}

//show:functions

// Several results; the error goes last.
func divide(a, b float64) (float64, error) {
	if b == 0 {
		return 0, errors.New("divide by zero")
	}
	return a / b, nil
}

// Variadic: nums is a []int.
func sum(nums ...int) (total int) { // named result
	for _, n := range nums {
		total += n
	}
	return total
}

//show:end

func Example_functions() {
	//show:functions
	q, err := divide(9, 2)
	fmt.Println(q, err)
	fmt.Println(sum(1, 2, 3), sum([]int{4, 5}...))
	// Output:
	// 4.5 <nil>
	// 6 9
	//show:end
}

func Example_closures() {
	//show:closures
	counter := func() func() int {
		n := 0
		return func() int { n++; return n } // captures n
	}
	next := counter()
	next()
	next()
	fmt.Println(next())
	// Output: 3
	//show:end
}

//show:deferfile

func firstBytes(path string, n int) ([]byte, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close() // runs however the function exits

	buf := make([]byte, n)
	read, err := f.Read(buf)
	return buf[:read], err
}

//show:end

func Example_deferfile() {
	_, err := firstBytes("/nope", 1)
	fmt.Println(err)
	// Output: open /nope: no such file or directory
}

func Example_defer() {
	//show:defer
	fmt.Println("start")
	for i := range 3 {
		defer fmt.Println("deferred", i)
	}
	fmt.Println("end")
	// Output:
	// start
	// end
	// deferred 2
	// deferred 1
	// deferred 0
	//show:end
}

func Example_slices() {
	//show:slices
	s := []int{1, 2, 3}
	s = append(s, 4, 5) // always reassign
	fmt.Println(s[1:3], s[:2], s[3:], len(s))

	buf := make([]int, 0, 100) // len 0, room for 100
	buf = append(buf, s...)    // append another slice
	fmt.Println(len(buf), cap(buf))
	// Output:
	// [2 3] [1 2] [4 5] 5
	// 5 100
	//show:end
}

func Example_slicespkg() {
	//show:slicespkg
	s := []int{3, 1, 2, 2}
	slices.Sort(s)
	s = slices.Compact(s) // drop adjacent duplicates
	i, found := slices.BinarySearch(s, 3)
	s = slices.Insert(s, 1, 9) // at index 1
	s = slices.Delete(s, 0, 1) // [from, to)
	c := slices.Clone(s)       // independent copy
	slices.Reverse(c)
	fmt.Println(s, c, i, found, slices.Max(s), slices.Contains(s, 9))
	// Output: [9 2 3] [3 2 9] 2 true 9 true
	//show:end
}

func Example_maps() {
	//show:maps
	ages := map[string]int{"ada": 36, "rob": 70}
	ages["ken"] = 83
	delete(ages, "rob")

	age, ok := ages["grace"] // missing key: zero value, false
	fmt.Println(age, ok, len(ages))

	for _, k := range slices.Sorted(maps.Keys(ages)) { // stable order
		fmt.Println(k, ages[k])
	}
	// Output:
	// 0 false 2
	// ada 36
	// ken 83
	//show:end
}

func Example_sets() {
	//show:sets
	seen := map[string]struct{}{} // a set: empty structs take no space
	for _, w := range strings.Fields("go gopher go") {
		seen[w] = struct{}{}
	}
	_, ok := seen["gopher"]
	fmt.Println(len(seen), ok)
	// Output: 2 true
	//show:end
}

func Example_wordcount() {
	//show:wordcount
	counts := map[string]int{}
	for w := range strings.FieldsSeq("the cat the hat") {
		counts[w]++ // missing keys start at 0
	}
	fmt.Println(counts) // fmt prints maps sorted by key
	// Output: map[cat:1 hat:1 the:2]
	//show:end
}

func Example_strings() {
	//show:strings
	s := "Go 世界"
	fmt.Println(len(s))                    // bytes
	fmt.Println(utf8.RuneCountInString(s)) // characters (code points)
	fmt.Println(s[0], string(s[0]))        // s[i] is a byte
	fmt.Println([]rune(s)[3], string([]rune(s)[3]))

	raw := `C:\no\escapes "here"` // backquotes: raw, may span lines
	fmt.Println(raw)
	// Output:
	// 9
	// 5
	// 71 G
	// 19990 世
	// C:\no\escapes "here"
	//show:end
}

func Example_builder() {
	//show:builder
	var b strings.Builder // += in a loop copies every time; this doesn't
	for i := range 3 {
		fmt.Fprintf(&b, "%d,", i)
	}
	fmt.Println(strings.TrimSuffix(b.String(), ","))
	// Output: 0,1,2
	//show:end
}

//show:iterators

// Evens yields 0, 2, 4… up to max.
func Evens(max int) iter.Seq[int] {
	return func(yield func(int) bool) {
		for i := 0; i <= max; i += 2 {
			if !yield(i) { // the caller hit break
				return
			}
		}
	}
}

//show:end

func Example_iterators() {
	//show:iterators
	for n := range Evens(100) {
		if n > 6 {
			break
		}
		fmt.Print(n, " ")
	}
	fmt.Println(slices.Collect(Evens(4)))
	// Output: 0 2 4 6 [0 2 4]
	//show:end
}
