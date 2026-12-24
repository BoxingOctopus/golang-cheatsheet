package std

import (
	"bufio"
	"cmp"
	"compress/gzip"
	"context"
	"database/sql"
	"encoding/json"
	jsonv2 "encoding/json/v2"
	"flag"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"syscall"
	"testing"
	"text/template"
	"time"
	"uuid"
)

func Example_strings() {
	//show:strings
	s := "  user=ada; role=admin "
	s = strings.TrimSpace(s)
	for part := range strings.SplitSeq(s, "; ") { // iterates, no slice
		key, val, ok := strings.Cut(part, "=")
		fmt.Println(key, strings.ToUpper(val), ok)
	}
	dir, file, _ := strings.CutLast("a/b/c.go", "/") // Go 1.27+
	fmt.Println(dir, file, strings.HasSuffix(file, ".go"))
	fmt.Println(strings.Join([]string{"x", "y"}, "-"), strings.Repeat("=", 5))
	// Output:
	// user ADA true
	// role ADMIN true
	// a/b c.go true
	// x-y =====
	//show:end
}

type P struct{ X, Y int }

func Example_sortby() {
	//show:sortby
	type person struct {
		name string
		age  int
	}
	people := []person{{"Rob", 70}, {"Ada", 36}, {"Ken", 70}}
	slices.SortFunc(people, func(a, b person) int {
		return cmp.Or(
			b.age-a.age,                     // oldest first
			strings.Compare(a.name, b.name), // then by name
		)
	})
	fmt.Println(people)
	// Output: [{Ken 70} {Rob 70} {Ada 36}]
	//show:end
}

func Example_time() {
	//show:time
	// Layouts are written as this exact moment: Mon Jan 2 15:04:05 MST 2006
	t, err := time.Parse(time.DateOnly, "2026-12-24")
	fmt.Println(t.Format("Mon, 2 Jan 2006"), err)
	fmt.Println(t.Add(36 * time.Hour).Format(time.RFC3339))
	fmt.Println(t.AddDate(0, 1, 0).Weekday(), t.YearDay())

	d := 90 * time.Minute
	fmt.Println(d, d.Hours())
	// Output:
	// Thu, 24 Dec 2026 <nil>
	// 2026-12-25T12:00:00Z
	// Sunday 358
	// 1h30m0s 1.5
	//show:end
}

//show:json

type Account struct {
	ID      int       `json:"id"`
	Email   string    `json:"email,omitempty"`  // dropped when ""
	Created time.Time `json:"created,omitzero"` // dropped when zero
	Secret  string    `json:"-"`                // never encoded
}

//show:end

func Example_json() {
	//show:json
	b, err := json.Marshal(Account{ID: 1, Secret: "hunter2"})
	fmt.Println(string(b), err)

	var a Account
	err = json.Unmarshal([]byte(`{"id": 2, "email": "a@b.c"}`), &a)
	fmt.Println(a.ID, a.Email, err)
	// Output:
	// {"id":1} <nil>
	// 2 a@b.c <nil>
	//show:end
}

func Example_jsonv2() {
	//show:jsonv2
	// import jsonv2 "encoding/json/v2"
	var v map[string]any
	err := jsonv2.Unmarshal([]byte(`{"a": 1, "a": 2}`), &v)
	fmt.Println(err != nil) // v2 rejects duplicate names

	var tags []string
	b, _ := jsonv2.Marshal(tags)
	fmt.Println(string(b)) // v1 gives null for a nil slice
	// Output:
	// true
	// []
	//show:end
}

func Example_files() {
	dir, _ := os.MkdirTemp("", "")
	defer os.RemoveAll(dir)
	//show:files
	path := filepath.Join(dir, "notes.txt")
	err := os.WriteFile(path, []byte("one\ntwo\n"), 0o644)

	data, err := os.ReadFile(path) // the whole file
	fmt.Println(len(data), err)

	f, err := os.Open(path) // or stream it
	if err != nil {
		return
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		fmt.Println(sc.Text())
	}
	if err := sc.Err(); err != nil {
		fmt.Println("read failed:", err)
	}
	// Output:
	// 8 <nil>
	// one
	// two
	//show:end
}

//show:readers

func countLines(r io.Reader) (n int, err error) { // accepts any reader
	sc := bufio.NewScanner(r)
	for sc.Scan() {
		n++
	}
	return n, sc.Err()
}

func countGzip(path string) (int, error) {
	f, err := os.Open(path)
	if err != nil {
		return 0, err
	}
	defer f.Close()
	zr, err := gzip.NewReader(f)
	if err != nil {
		return 0, err
	}
	defer zr.Close()
	return countLines(zr)
}

//show:end

func Example_readers() {
	//show:readers
	n, _ := countLines(strings.NewReader("a\nb\nc"))
	fmt.Println(n)
	// Output: 3
	//show:end
	countGzip("")
}

func Example_slog() {
	//show:slog
	log := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
		Level: slog.LevelInfo,
		//show:end
		ReplaceAttr: func(_ []string, a slog.Attr) slog.Attr {
			if a.Key == "time" {
				return slog.Attr{}
			}
			return a
		},
		//show:slog
	}))
	log = log.With("service", "api")
	log.Debug("not shown")
	log.Info("request", "method", "GET", "status", 200)
	//show:end
	// Output: {"level":"INFO","msg":"request","service":"api","method":"GET","status":200}
}

func Example_regexp() {
	//show:regexp
	re := regexp.MustCompile(`(\w+)@(\w+\.\w+)`) // compile once, reuse
	m := re.FindStringSubmatch("mail ada@example.com now")
	fmt.Println(m[1], m[2])
	fmt.Println(re.ReplaceAllString("ada@example.com", "$2"))
	// Output:
	// ada example.com
	// example.com
	//show:end
}

func Example_template() {
	//show:template
	t := template.Must(template.New("hi").Parse(
		"Hi {{.Name}}!{{range .Items}}\n- {{.}}{{else}} Nothing here.{{end}}\n"))
	err := t.Execute(os.Stdout, map[string]any{
		"Name": "Ada", "Items": []string{"tea", "code"},
	}) // for web pages use html/template: same API, escapes for you
	//show:end
	_ = err
	// Output:
	// Hi Ada!
	// - tea
	// - code
}

func Example_uuid() {
	//show:uuid
	id := uuid.New()    // random
	key := uuid.NewV7() // time-ordered: kinder to database indexes
	same, err := uuid.Parse(id.String())
	fmt.Println(same == id, key != id, err)
	// Output: true true <nil>
	//show:end
}

//show:flag

func parseFlags() (addr string, verbose bool, args []string) {
	flag.StringVar(&addr, "addr", ":8080", "listen address")
	flag.BoolVar(&verbose, "v", false, "verbose output")
	flag.Parse()
	return addr, verbose, flag.Args() // what's left
}

//show:end

//show:exec

func gitHead(ctx context.Context) (string, error) {
	// Arguments go to the program as they are: no shell, no quoting bugs.
	out, err := exec.CommandContext(ctx, "git", "rev-parse", "HEAD").Output()
	return strings.TrimSpace(string(out)), err
}

//show:end

//show:server

func routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /users/{id}", getUser) // method + path wildcard
	mux.HandleFunc("GET /files/{path...}", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, r.PathValue("path")) // the rest of the path
	})
	return mux
}

func getUser(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if id == "0" {
		http.Error(w, "no such user", http.StatusNotFound)
		return // http.Error doesn't stop the handler
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"id": id})
}

//show:end

//show:middleware

func logging(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		slog.Info("request", "method", r.Method, "path", r.URL.Path, "took", time.Since(start))
	})
}

// handler := logging(routes())

//show:end

//show:shutdown

func serve() error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	srv := &http.Server{
		Addr:              ":8080",
		Handler:           logging(routes()),
		ReadHeaderTimeout: 5 * time.Second, // the default is no timeout
	}
	errc := make(chan error, 1)
	go func() { errc <- srv.ListenAndServe() }()

	select {
	case err := <-errc: // couldn't start: port in use, say
		return err
	case <-ctx.Done(): // Ctrl-C, or the container is stopping
	}
	grace, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	return srv.Shutdown(grace) // waits for requests in flight
}

//show:end

//show:client

var client = &http.Client{Timeout: 10 * time.Second} // the default client never times out

func fetch(ctx context.Context, url string) (*Account, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}
	res, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close() // or the connection leaks

	if res.StatusCode != http.StatusOK { // a 404 is not an error to Go
		return nil, fmt.Errorf("GET %s: %s", url, res.Status)
	}
	var a Account
	return &a, json.NewDecoder(res.Body).Decode(&a)
}

//show:end

//show:sql

func emails(ctx context.Context, db *sql.DB, minAge int) ([]string, error) {
	rows, err := db.QueryContext(ctx,
		`SELECT email FROM users WHERE age >= $1`, minAge) // never build SQL with Sprintf
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var out []string
	for rows.Next() {
		var e string
		if err := rows.Scan(&e); err != nil {
			return nil, err
		}
		out = append(out, e)
	}
	return out, rows.Err() // did the loop end early?
}

//show:end

//show:tx

func transfer(ctx context.Context, db *sql.DB, from, to, cents int) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback() // does nothing after a Commit

	const q = `UPDATE accounts SET cents = cents + $1 WHERE id = $2`
	if _, err := tx.ExecContext(ctx, q, -cents, from); err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, q, cents, to); err != nil {
		return err
	}
	return tx.Commit()
}

//show:end

func Slugify(s string) string {
	return strings.Join(strings.Fields(strings.ToLower(s)), "-")
}

//show:tabletest

func TestSlugify(t *testing.T) {
	tests := map[string]struct{ in, want string }{
		"spaces": {"Hello Go World", "hello-go-world"},
		"empty":  {"", ""},
		"padded": {"  Go ", "go"},
	}
	for name, tc := range tests {
		t.Run(name, func(t *testing.T) { // go test -run TestSlugify/empty
			t.Parallel()
			if got := Slugify(tc.in); got != tc.want {
				t.Errorf("Slugify(%q) = %q, want %q", tc.in, got, tc.want)
			}
		})
	}
}

//show:end

//show:httptest

func TestGetUser(t *testing.T) {
	req := httptest.NewRequest("GET", "/users/42", nil)
	rec := httptest.NewRecorder()
	routes().ServeHTTP(rec, req) // no network needed

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", rec.Code) // Fatal stops this test
	}
	if got := strings.TrimSpace(rec.Body.String()); got != `{"id":"42"}` {
		t.Errorf("body = %s", got) // Error keeps going
	}
}

//show:end

//show:benchmark

func BenchmarkSlugify(b *testing.B) {
	b.ReportAllocs()
	for b.Loop() { // Go 1.24+: replaces i < b.N
		Slugify("Hello Go World")
	}
}

//show:end

//show:fuzz

func FuzzSlugify(f *testing.F) {
	f.Add("Hello World") // seed input
	f.Fuzz(func(t *testing.T, s string) {
		if strings.Contains(Slugify(s), " ") { // a property that always holds
			t.Errorf("space left in %q", Slugify(s))
		}
	})
}

//show:end

func Example_fmt() {
	p := P{1, 2}
	fmt.Printf("%v|%+v|%#v|%T\n", p, p, p, p)
	fmt.Printf("%d|%05d|%x|%#x|%b|%c|%U\n", 42, 42, 255, 255, 5, 'G', '世')
	fmt.Printf("%.2f|%8.2f|%e|%g\n", 3.14159, 3.14159, 1234.5, 0.5)
	fmt.Printf("%s|%q|%-6s|%6s|%x\n", "go", "go", "go", "go", "go")
	fmt.Printf("%t|%%\n", true)
	// Output:
	// {1 2}|{X:1 Y:2}|std.P{X:1, Y:2}|std.P
	// 42|00042|ff|0xff|101|G|U+4E16
	// 3.14|    3.14|1.234500e+03|0.5
	// go|"go"|go    |    go|676f
	// true|%
}

func TestClient(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, `{"id":9}`) }))
	defer srv.Close()
	a, err := fetch(t.Context(), srv.URL)
	if err != nil || a.ID != 9 {
		t.Fatal(a, err)
	}
	rec := httptest.NewRecorder()
	logging(routes()).ServeHTTP(rec, httptest.NewRequest("GET", "/files/a/b.txt", nil))
	if rec.Body.String() != "a/b.txt\n" {
		t.Fatal(rec.Body.String())
	}
}
