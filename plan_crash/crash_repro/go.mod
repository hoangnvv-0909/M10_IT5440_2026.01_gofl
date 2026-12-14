// Module path is a placeholder: change it to the real repository path
// (for example github.com/<org>/gofl) once hosting is decided, before
// other packages import each other widely.
//
// One module for gofl crash (group C) and gofl perf (group E); the Go
// version is the higher of the two former modules.
module gofl

go 1.26.0

require github.com/google/pprof v0.0.0-20261111200114-fac431ef4d26
