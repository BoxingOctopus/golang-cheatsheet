package gotchas

import (
	"encoding/json"
	"fmt"
	"slices"
	"time"
)

type MyErr struct{}

func (*MyErr) Error() string { return "my error" }

//show:nilbad

func mayFail() error {
	var e *MyErr // nil pointer
	return e     // non-nil interface: it still has a type
}

//show:end

func Example_nilbad() {
	//show:nilbad
	fmt.Println(mayFail() == nil)
	// Output: false
	//show:end
}

//show:nilgood

func mayFailFixed() error {
	var e *MyErr
	if e != nil {
		return e
	}
	return nil // a literal nil
}

//show:end

func Example_nilgood() {
	//show:nilgood
	fmt.Println(mayFailFixed() == nil)
	// Output: true
	//show:end
}

func Example_aliasbad() {
	//show:aliasbad
	all := []int{1, 2, 3, 4}
	head := all[:2]
	head = append(head, 99) // cap is 4, so this writes into all
	fmt.Println(all)
	// Output: [1 2 99 4]
	//show:end
	_ = head
}

func Example_aliasgood() {
	//show:aliasgood
	all := []int{1, 2, 3, 4}
	head := all[:2:2]       // third index caps capacity at 2
	head = append(head, 99) // has to copy
	fmt.Println(all, head)
	fmt.Println(slices.Clone(all[:2])) // or just clone
	// Output:
	// [1 2 3 4] [1 2 99]
	// [1 2]
	//show:end
}

type Item struct{ Price int }

func Example_rangebad() {
	//show:rangebad
	items := []Item{{10}, {20}}
	for _, it := range items {
		it.Price *= 2 // it is a copy
	}
	fmt.Println(items)
	// Output: [{10} {20}]
	//show:end
}

func Example_rangegood() {
	//show:rangegood
	items := []Item{{10}, {20}}
	for i := range items {
		items[i].Price *= 2
	}
	fmt.Println(items)
	// Output: [{20} {40}]
	//show:end
}

func Example_deferbad() {
	//show:deferbad
	status := "failed"
	defer fmt.Println("status:", status) // evaluated now
	status = "ok"
	// Output: status: failed
	//show:end
	_ = status
}

func Example_defergood() {
	//show:defergood
	status := "failed"
	defer func() { fmt.Println("status:", status) }() // read at exit
	status = "ok"
	// Output: status: ok
	//show:end
}

func Example_nilmapbad() {
	defer func() { fmt.Println("panic:", recover()) }()
	//show:nilmapbad
	var m map[string]int
	fmt.Println(m["a"]) // reading is fine
	m["a"] = 1          // writing panics
	// Output:
	// 0
	// panic: assignment to entry in nil map
	//show:end
}

func Example_nilmapgood() {
	//show:nilmapgood
	m := map[string]int{} // or make(map[string]int)
	m["a"] = 1
	fmt.Println(m)
	// Output: map[a:1]
	//show:end
}

func load() (int, error) { return 7, nil }

func Example_shadowbad() {
	//show:shadowbad
	n := 0
	if true {
		n, err := load() // := makes a new n in this block
		_, _ = n, err
	}
	fmt.Println(n)
	// Output: 0
	//show:end
}

func Example_shadowgood() {
	//show:shadowgood
	n := 0
	if true {
		var err error
		n, err = load() // = assigns to the outer n
		_ = err
	}
	fmt.Println(n)
	// Output: 7
	//show:end
}

func Example_jsonbad() {
	//show:jsonbad
	type user struct {
		name string // unexported: encoding/json can't see it
	}
	b, _ := json.Marshal(user{name: "Ada"})
	fmt.Println(string(b))
	// Output: {}
	//show:end
}

func Example_jsongood() {
	//show:jsongood
	type user struct {
		Name string `json:"name"`
	}
	b, _ := json.Marshal(user{Name: "Ada"})
	fmt.Println(string(b))
	// Output: {"name":"Ada"}
	//show:end
}

func Example_divbad() {
	//show:divbad
	done, total := 1, 3
	fmt.Println(done / total * 100)
	// Output: 0
	//show:end
}

func Example_divgood() {
	//show:divgood
	done, total := 1, 3
	fmt.Printf("%.1f\n", float64(done)/float64(total)*100)
	// Output: 33.3
	//show:end
}

func Example_timebad() {
	//show:timebad
	utc := time.Date(2026, 1, 1, 12, 0, 0, 0, time.UTC)
	est := utc.In(time.FixedZone("EST", -5*3600))
	fmt.Println(utc == est) // compares the zone too
	// Output: false
	//show:end
}

func Example_timegood() {
	//show:timegood
	utc := time.Date(2026, 1, 1, 12, 0, 0, 0, time.UTC)
	est := utc.In(time.FixedZone("EST", -5*3600))
	fmt.Println(utc.Equal(est)) // same instant
	// Output: true
	//show:end
}
