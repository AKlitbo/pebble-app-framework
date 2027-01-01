# Host unit tests for the pure src/c code. Run under WSL or any Linux with gcc.
# Each *.spec.c anywhere under src/c is a standalone Unity program. `make` builds
# and runs them all and returns non-zero if any test fails, so it doubles as the
# CI gate. The spec files never reach the watch, since the waf build's paf_staging.py leaves them out
# when it stages the framework's C.
#
# Most of these cover src/c/core: date and moon and beats maths, number and text
# formatting, unit conversion. All of it plain arithmetic that needs no watch, which
# is why the suite runs in about a second. A unit under src/c/pebble that decides
# something on its own joins them, such as the outbox queue and the store poll, and
# host/pebble.h stands in for the handful of SDK names those need. Anything that
# would need persist, a dictionary or AppMessage faked is left to the device.

CC      ?= cc
# -Wno-unused-parameter keeps the SDK callback signatures (void *data and the like) quiet
# -fwrapv makes a signed overflow wrap rather than be undefined, so -O2 cannot quietly hide an
# overflow a spec is there to catch
# -Wno-stringop-truncation quiets gcc on cstring_fit, whose whole job is to cut a string to its buffer.
# CI fails on any warning, and the Pebble toolchain's gcc has no such warning to match it
CFLAGS  ?= -std=c11 -Wall -Wextra -Wno-unused-parameter -Wno-stringop-truncation -fwrapv -O2
# Unity and host/ ship in src/tools/c-spec, so a face's paf/ has them for its own specs
# host/ holds the stub pebble.h that lets the pure src/c/pebble sources compile off the watch
# a plugin's C folder is a root too, so its spec includes its headers the way a face does
C_SPEC = ../../../src/tools/c-spec
PLUGIN_C = $(wildcard ../../../src/plugins/*/c)
INCLUDES = -I../../../src/c/core -I../../../src/c/pebble $(addprefix -I,$(PLUGIN_C)) -I$(C_SPEC)/host -I$(C_SPEC)/unity
# Unity flushes after each test, so a spec that crashes still shows the FAIL lines printed before it.
# stdout to a pipe is buffered, and a crash loses whatever is still in the buffer
DEFINES = -DUNITY_USE_FLUSH_STDOUT

BUILD = build
UNITY = $(C_SPEC)/unity/unity.c

# every pure core source, minus the spec files themselves
CORE_SRC = $(shell find ../../../src/c/core -name '*.c' ! -name '*.spec.c')

# every colocated spec anywhere under src/c or a plugin's c/, three folders up from here
SPECS = $(shell find ../../../src/c $(PLUGIN_C) -name '*.spec.c')

# a coverage build runs the same specs with no optimizing, so a line marked as run really ran
# the sources are named relative to this folder, and gcov later runs from somewhere else, so
# -fprofile-abs-path records each one by its full path
COVERAGE_BUILD = $(BUILD)/coverage
COVERAGE_OUT  ?= ../../../docs/site/dist/coverage/c
COVERAGE_FLAGS = $(filter-out -O%,$(CFLAGS)) -O0 -g --coverage -fprofile-abs-path

# every compile that has to stop, each with the text its error has to hold on its first line,
# after // stops:
STOPS = $(wildcard stops/*.c)

.PHONY: test stops coverage clean
.DEFAULT_GOAL := test

# compile each spec fresh, then run it right away. every spec gets the whole of core, plus its own
# sibling source when it has one outside core (a header-only unit has none, and needs none)
# each binary is named by the spec's path from src/, so a plugin spec and a core spec that share a
# file name never share a binary or its coverage data
test:
	@mkdir -p $(BUILD)
	@fail=0; \
	for spec in $(SPECS); do \
	  name=$$(echo "$${spec#../../../src/}" | sed -e 's|\.spec\.c$$||' -e 's|/|_|g'); \
	  bin=$(BUILD)/$$name; \
	  sibling=$${spec%.spec.c}.c; \
	  case " $(CORE_SRC) " in *" $$sibling "*) sibling="";; esac; \
	  [ -n "$$sibling" ] && [ -f "$$sibling" ] || sibling=""; \
	  echo "== $$spec =="; \
	  $(CC) $(CFLAGS) $(DEFINES) $(INCLUDES) $$spec $$sibling $(CORE_SRC) $(UNITY) -o $$bin || { fail=1; continue; }; \
	  $$bin || fail=1; \
	done; \
	$(MAKE) --no-print-directory stops || fail=1; \
	exit $$fail

# a stop passes only when its compile fails with its own text, so a check that quietly stopped
# stopping fails here. gcc's messages stay in the shell, since an error printed here would read to
# CI as a spec that did not build. LC_ALL=C keeps gcc's quotes plain, but gcc 15 puts single quotes
# round a macro or a suffix where gcc 13 put double, so a stop line leaves such a name out
stops:
	@fail=0; \
	for stop in $(STOPS); do \
	  want=$$(sed -n '1s|^// stops: ||p' $$stop); \
	  if [ -z "$$want" ]; then \
	    echo "$$stop has no // stops: line to say what its error holds"; fail=1; continue; \
	  fi; \
	  if out=$$(LC_ALL=C $(CC) $(CFLAGS) $(DEFINES) $(INCLUDES) -fsyntax-only $$stop 2>&1); then \
	    echo "$$stop built, and it has to stop with: $$want"; fail=1; \
	  elif ! printf '%s\n' "$$out" | grep -qF -- "$$want"; then \
	    echo "$$stop stopped, but not with: $$want"; fail=1; \
	  fi; \
	done; \
	[ $$fail -ne 0 ] || echo "stops: $(words $(STOPS)) compiles stopped as they should"; \
	exit $$fail

# runs the suite as a coverage build, then has gcovr write the report the docs site publishes
# a failing spec stops here before gcovr runs, so a red suite never publishes a report
coverage:
	@rm -rf $(COVERAGE_BUILD)
	@mkdir -p $(COVERAGE_OUT)
	@$(MAKE) --no-print-directory test BUILD=$(COVERAGE_BUILD) CFLAGS="$(COVERAGE_FLAGS)"
	gcovr --root ../../.. --object-directory $(COVERAGE_BUILD) \
	  --filter ../../../src/c/core/ --filter ../../../src/c/pebble/ --filter ../../../src/plugins/ --exclude '.*\.spec\.c$$' \
	  --html-nested $(COVERAGE_OUT)/index.html --html-title "Host C Specs" \
	  --json-summary $(COVERAGE_OUT)/summary.json

clean:
	rm -rf $(BUILD)
