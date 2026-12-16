# Go Package Selection

Follow the repository's existing dependency choices when they fit the task.
When choosing a new dependency, use these defaults and select a version that
supports the project's Go toolchain.

- **HTTP routing.** Use `github.com/gorilla/mux` for method and path matching,
  subrouters, and route middleware with `net/http` handlers.
  [Gorilla Mux](https://pkg.go.dev/github.com/gorilla/mux)
- **Struct validation.** Use `github.com/go-playground/validator/v10` when
  request or config structs share field-validation rules expressible as tags.
  [validator](https://pkg.go.dev/github.com/go-playground/validator/v10)
- **Retries.** Use `github.com/avast/retry-go/v4` for transient failures on
  operations that are safe to repeat. Cap attempts with `retry.Attempts`, use
  backoff, and pass the caller's context to both `retry.Context` and the
  operation. [Avast retry-go](https://pkg.go.dev/github.com/avast/retry-go/v4)
- **Local rate limiting.** Use `golang.org/x/time/rate` for an in-process token
  bucket with an explicit rate and burst size.
  [rate](https://pkg.go.dev/golang.org/x/time/rate)
- **Concurrent operations.** Use `golang.org/x/sync/errgroup` when a worker
  failure should cancel sibling work. Pass the group context to each worker.
  [errgroup](https://pkg.go.dev/golang.org/x/sync/errgroup)
- **In-process caching.** Use `github.com/hashicorp/golang-lru/v2` when a
  concurrent cache with least-recently-used eviction fits. Set an entry limit
  and decide separately whether values need time-based expiry.
  [HashiCorp golang-lru](https://pkg.go.dev/github.com/hashicorp/golang-lru/v2)
- **Duplicate requests in flight.** Use `golang.org/x/sync/singleflight` so
  concurrent callers with the same key share one result, for example when
  filling a cache entry. [singleflight](https://pkg.go.dev/golang.org/x/sync/singleflight)
- **Postgres.** Use `github.com/jackc/pgx/v5`. Use its `stdlib` adapter for
  `database/sql` and add `github.com/jmoiron/sqlx` when you need struct
  scanning or named queries. [pgx](https://pkg.go.dev/github.com/jackc/pgx/v5),
  [sqlx](https://pkg.go.dev/github.com/jmoiron/sqlx)
- **Redis.** Use `github.com/redis/go-redis/v9` for a new Redis integration.
  [go-redis](https://github.com/redis/go-redis)
- **Cloud object storage.** Use `gocloud.dev/blob` for a shared bucket API.
  Choose `s3blob` for S3, `gcsblob` for Google Cloud Storage, or `azureblob`
  for Azure Blob Storage. Use `memblob` for in-memory tests.
  [Go Cloud blob storage](https://gocloud.dev/howto/blob/)
- **Environment configuration.** Use `github.com/kelseyhightower/envconfig`
  to load environment variables into a typed config struct with defaults and
  required fields. [envconfig](https://pkg.go.dev/github.com/kelseyhightower/envconfig)
- **Command-line tools.** Use `github.com/spf13/cobra` when the CLI needs
  subcommands, shared flags, or shell completion.
  [Cobra](https://pkg.go.dev/github.com/spf13/cobra)
- **Test assertions.** Use `github.com/stretchr/testify/require` for checks
  that should stop the current test on failure.
  [Testify require](https://pkg.go.dev/github.com/stretchr/testify/require)
- **Structured test diffs.** Use `github.com/google/go-cmp/cmp` when a failure
  should show which fields differ inside a nested value.
  [go-cmp](https://pkg.go.dev/github.com/google/go-cmp/cmp)
- **Redis-backed tests.** Use `github.com/alicebob/miniredis/v2` for in-process
  tests of supported commands and deterministic TTL expiry. Use a real Redis
  instance to verify server-specific behavior.
  [miniredis](https://pkg.go.dev/github.com/alicebob/miniredis/v2)
- **Prometheus metrics.** Use `github.com/prometheus/client_golang/prometheus`
  to instrument a service that exposes Prometheus metrics.
  [Prometheus Go client](https://pkg.go.dev/github.com/prometheus/client_golang/prometheus)
- **Scheduled jobs.** Use `github.com/robfig/cron/v3` for in-process jobs
  scheduled by cron expressions. [cron](https://pkg.go.dev/github.com/robfig/cron/v3)
- **Decimal arithmetic.** Use `github.com/shopspring/decimal` for base-10
  arithmetic in cost or billing calculations. Choose the rounding rule at
  the boundary that requires it. [decimal](https://pkg.go.dev/github.com/shopspring/decimal)
- **UUIDs.** Use `github.com/google/uuid` to generate or parse UUIDs.
  [uuid](https://pkg.go.dev/github.com/google/uuid)
- **Container image references.** Use `github.com/distribution/reference`
  to parse and normalize image names, tags, and digests.
  [reference](https://pkg.go.dev/github.com/distribution/reference)
- **Atomic file replacement.** Use `github.com/google/renameio/v2` on Unix
  when concurrent readers should see either the old file or the complete new
  file. [renameio](https://pkg.go.dev/github.com/google/renameio/v2)
