<?xml version='1.0' encoding='UTF-8' standalone='yes' ?>
<tagfile doxygen_version="1.18.0" doxygen_gitid="8e760943e5d9581a444cf327f43a0b4d20d29482">
  <compound kind="file">
    <name>astro.c</name>
    <path>src/c/core/clock/</path>
    <filename>astro_8c.html</filename>
    <includes id="astro_8h" name="astro.h" local="yes" import="no" module="no" objc="no">clock/astro.h</includes>
    <member kind="function">
      <type>int32_t</type>
      <name>astro_jd_centi</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8847a29aa0210773d90c83257417e30d</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>astro.h</name>
    <path>src/c/core/clock/</path>
    <filename>astro_8h.html</filename>
    <member kind="function">
      <type>int32_t</type>
      <name>astro_jd_centi</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8847a29aa0210773d90c83257417e30d</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>beats.c</name>
    <path>src/c/core/clock/</path>
    <filename>beats_8c.html</filename>
    <includes id="beats_8h" name="beats.h" local="yes" import="no" module="no" objc="no">clock/beats.h</includes>
    <includes id="scale_8h" name="scale.h" local="yes" import="no" module="no" objc="no">math/scale.h</includes>
    <member kind="function">
      <type>int</type>
      <name>beats_from_ms</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga748d1547c38334f1800f0d0bf0ddfb63</anchor>
      <arglist>(int32_t ms_into_bmt_day)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>ms_until_next_beat</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7b06de249c8214693fdf100d868f54f4</anchor>
      <arglist>(int32_t ms_into_bmt_day)</arglist>
    </member>
    <member kind="function">
      <type>int32_t</type>
      <name>beats_ms_from_hms</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga60ea394a4edab1661bfdfcec61a49a73</anchor>
      <arglist>(int hour, int minute, int second, uint16_t ms)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>token_at</name>
      <anchorfile>beats_8c.html</anchorfile>
      <anchor>af9f96a0956b8fe8f3c08e08739e8a28d</anchor>
      <arglist>(const char *text)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>beats_has_token</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaaed371b1b105688cc7ca824ba6ed0090</anchor>
      <arglist>(const char *format)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>beats_expand_token</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2fdfec41ce1bb098586cf3d82c921cd5</anchor>
      <arglist>(char *text, int beats)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>beats.h</name>
    <path>src/c/core/clock/</path>
    <filename>beats_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>MS_PER_BEAT</name>
      <anchorfile>beats_8h.html</anchorfile>
      <anchor>a0d6afbe4b8f974a909bafc6794fc6a55</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>MS_PER_DAY</name>
      <anchorfile>beats_8h.html</anchorfile>
      <anchor>a252dcc38a8013d69f8a9448187565604</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>MS_PER_SEC</name>
      <anchorfile>beats_8h.html</anchorfile>
      <anchor>a98c842b52ffe344288b6e38b12417baa</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SECS_PER_DAY</name>
      <anchorfile>beats_8h.html</anchorfile>
      <anchor>ae6bc10904b2b09a717f1fb81cce017de</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SECS_PER_HOUR</name>
      <anchorfile>beats_8h.html</anchorfile>
      <anchor>a11528d10d5838afd2d0ec2f5841167cf</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SECS_PER_MIN</name>
      <anchorfile>beats_8h.html</anchorfile>
      <anchor>a5e7d1008e5b26253223a67794b77a806</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>BMT_UTC_OFFSET_S</name>
      <anchorfile>beats_8h.html</anchorfile>
      <anchor>a9351772e84923ba8b628942ab6b85161</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>BEATS_TOKEN</name>
      <anchorfile>beats_8h.html</anchorfile>
      <anchor>ade6bb8e23f719514ba1b95799c33ca50</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>BEATS_TOKEN_LEN</name>
      <anchorfile>beats_8h.html</anchorfile>
      <anchor>a57ea4ea833a212d20c37d466acf54a09</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>beats_from_ms</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga748d1547c38334f1800f0d0bf0ddfb63</anchor>
      <arglist>(int32_t ms_into_bmt_day)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>ms_until_next_beat</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7b06de249c8214693fdf100d868f54f4</anchor>
      <arglist>(int32_t ms_into_bmt_day)</arglist>
    </member>
    <member kind="function">
      <type>int32_t</type>
      <name>beats_ms_from_hms</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga60ea394a4edab1661bfdfcec61a49a73</anchor>
      <arglist>(int hour, int minute, int second, uint16_t ms)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>beats_has_token</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaaed371b1b105688cc7ca824ba6ed0090</anchor>
      <arglist>(const char *format)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>beats_expand_token</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2fdfec41ce1bb098586cf3d82c921cd5</anchor>
      <arglist>(char *text, int beats)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>clock_format.c</name>
    <path>src/c/core/clock/</path>
    <filename>clock__format_8c.html</filename>
    <includes id="clock__format_8h" name="clock_format.h" local="yes" import="no" module="no" objc="no">clock/clock_format.h</includes>
    <member kind="function">
      <type>const char *</type>
      <name>clock_meridiem</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga23e71e72d9f1a52c2f002412f617ccc4</anchor>
      <arglist>(int hour24, ClockStyle style)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>clock_format_hm</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga1a64056f265b6640e8765e699feea236</anchor>
      <arglist>(char *out, size_t n, int hour24, int minute, ClockStyle style)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>clock_format_minutes</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4cc5e2cd6ae213f1ee6712c92e8553a4</anchor>
      <arglist>(char *out, size_t n, int minutes)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>clock_format.h</name>
    <path>src/c/core/clock/</path>
    <filename>clock__format_8h.html</filename>
    <member kind="enumeration">
      <type></type>
      <name>ClockStyle</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac0a74990212c4be674e0784dd1df2603</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>CLOCK_STYLE_24H</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggac0a74990212c4be674e0784dd1df2603a13f279c9d55cf4495a7a9c3147164aaf</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>CLOCK_STYLE_12H</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggac0a74990212c4be674e0784dd1df2603a2f4872f512026f6d2ae661852d7fafd6</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>CLOCK_STYLE_12H_NO_LEAD</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggac0a74990212c4be674e0784dd1df2603a392a5865d87ec9b28b1044639616b913</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>clock_meridiem</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga23e71e72d9f1a52c2f002412f617ccc4</anchor>
      <arglist>(int hour24, ClockStyle style)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>clock_format_hm</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga1a64056f265b6640e8765e699feea236</anchor>
      <arglist>(char *out, size_t n, int hour24, int minute, ClockStyle style)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>clock_format_minutes</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4cc5e2cd6ae213f1ee6712c92e8553a4</anchor>
      <arglist>(char *out, size_t n, int minutes)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>date.c</name>
    <path>src/c/core/clock/</path>
    <filename>date_8c.html</filename>
    <includes id="date_8h" name="date.h" local="yes" import="no" module="no" objc="no">clock/date.h</includes>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>is_leap</name>
      <anchorfile>date_8c.html</anchorfile>
      <anchor>a506f07c45946335c5ec3a88e78ca5e78</anchor>
      <arglist>(int year)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>dec31_wday</name>
      <anchorfile>date_8c.html</anchorfile>
      <anchor>a1a6b972504fbe2691560543745c1f5ce</anchor>
      <arglist>(int year)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_iso_weeks_in_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga70f355976c89a7190d80f6d344631710</anchor>
      <arglist>(int year)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>raw_week</name>
      <anchorfile>date_8c.html</anchorfile>
      <anchor>a2ec80a6baceb057022750ccc09a69ac5</anchor>
      <arglist>(int yday, int wday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_iso_week</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaee874b4db4f19a63aec92cf2c57defd2</anchor>
      <arglist>(int year, int yday, int wday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_iso_week_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0c190d7c5d5f7d46fc36c3f04bd3e56a</anchor>
      <arglist>(int year, int yday, int wday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_day_of_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadde776e9b470fd4e9df1307415b09851</anchor>
      <arglist>(int yday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_days_left_in_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3c68f59a1602b5e27b1a05a0d63b499c</anchor>
      <arglist>(int year, int yday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_weeks_left_in_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8892a0d27efd802c98dfb09c52acf19b</anchor>
      <arglist>(int year, int yday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_days_in_month</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaef88f0efc2274de9f1984658aea37f9b</anchor>
      <arglist>(int year, int mon0)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_first_wday</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0b126160626de63678618d54227455ad</anchor>
      <arglist>(int wday, int mday)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static long</type>
      <name>days_before_year</name>
      <anchorfile>date_8c.html</anchorfile>
      <anchor>a38da5b4149acfcc08db3b5d476aef08e</anchor>
      <arglist>(int year)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_days_between</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae9adb897098ef8db9dd81af486e8d1b2</anchor>
      <arglist>(int year_from, int yday_from, int year_to, int yday_to)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>field_at</name>
      <anchorfile>date_8c.html</anchorfile>
      <anchor>a3e0fa6934d332db5da59b104239f5d6e</anchor>
      <arglist>(const char *format, const char *fields)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>date_format_day_first</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga279977b474ba4fb4f1441ee81f4d7eaa</anchor>
      <arglist>(const char *format)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>date.h</name>
    <path>src/c/core/clock/</path>
    <filename>date_8h.html</filename>
    <member kind="function">
      <type>int</type>
      <name>date_iso_week</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaee874b4db4f19a63aec92cf2c57defd2</anchor>
      <arglist>(int year, int yday, int wday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_iso_week_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0c190d7c5d5f7d46fc36c3f04bd3e56a</anchor>
      <arglist>(int year, int yday, int wday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_iso_weeks_in_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga70f355976c89a7190d80f6d344631710</anchor>
      <arglist>(int year)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_day_of_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadde776e9b470fd4e9df1307415b09851</anchor>
      <arglist>(int yday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_days_left_in_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3c68f59a1602b5e27b1a05a0d63b499c</anchor>
      <arglist>(int year, int yday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_weeks_left_in_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8892a0d27efd802c98dfb09c52acf19b</anchor>
      <arglist>(int year, int yday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_days_in_month</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaef88f0efc2274de9f1984658aea37f9b</anchor>
      <arglist>(int year, int mon0)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_first_wday</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0b126160626de63678618d54227455ad</anchor>
      <arglist>(int wday, int mday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_days_between</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae9adb897098ef8db9dd81af486e8d1b2</anchor>
      <arglist>(int year_from, int yday_from, int year_to, int yday_to)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>date_format_day_first</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga279977b474ba4fb4f1441ee81f4d7eaa</anchor>
      <arglist>(const char *format)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>duration.c</name>
    <path>src/c/core/clock/</path>
    <filename>duration_8c.html</filename>
    <includes id="duration_8h" name="duration.h" local="yes" import="no" module="no" objc="no">clock/duration.h</includes>
    <member kind="function">
      <type>void</type>
      <name>duration_hm</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4fe493c620f4247fb241b538db2aec72</anchor>
      <arglist>(char *out, size_t n, int minutes)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>duration_hm_compact</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0b34387761f2f9297553dcad5ac0f206</anchor>
      <arglist>(char *out, size_t n, int minutes)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>duration_reading</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga108f00d4451d5c1579f21233b69fecbf</anchor>
      <arglist>(char *out, size_t n, int minutes, bool tight)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>duration.h</name>
    <path>src/c/core/clock/</path>
    <filename>duration_8h.html</filename>
    <member kind="function">
      <type>void</type>
      <name>duration_hm</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4fe493c620f4247fb241b538db2aec72</anchor>
      <arglist>(char *out, size_t n, int minutes)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>duration_hm_compact</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0b34387761f2f9297553dcad5ac0f206</anchor>
      <arglist>(char *out, size_t n, int minutes)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>duration_reading</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga108f00d4451d5c1579f21233b69fecbf</anchor>
      <arglist>(char *out, size_t n, int minutes, bool tight)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hour_latch.c</name>
    <path>src/c/core/clock/</path>
    <filename>hour__latch_8c.html</filename>
    <includes id="hour__latch_8h" name="hour_latch.h" local="yes" import="no" module="no" objc="no">clock/hour_latch.h</includes>
    <member kind="function">
      <type>time_t</type>
      <name>hour_latch_start</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7c35b1a9c0faafc665826130832ddf52</anchor>
      <arglist>(time_t now, int tm_min, int tm_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hour_latch_take</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaafead0993ab7c57e2ae8a7b8fe65d6d7</anchor>
      <arglist>(HourLatch *latch, int tick_min, time_t start)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hour_latch_seed</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3cbf613cf79116cd37b00238914036f8</anchor>
      <arglist>(HourLatch *latch, time_t start)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hour_latch.h</name>
    <path>src/c/core/clock/</path>
    <filename>hour__latch_8h.html</filename>
    <class kind="struct">HourLatch</class>
    <member kind="define">
      <type>#define</type>
      <name>HOUR_LATCH_EMPTY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9462df08933e714a6f14495ba12c19e4</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>time_t</type>
      <name>hour_latch_start</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7c35b1a9c0faafc665826130832ddf52</anchor>
      <arglist>(time_t now, int tm_min, int tm_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hour_latch_take</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaafead0993ab7c57e2ae8a7b8fe65d6d7</anchor>
      <arglist>(HourLatch *latch, int tick_min, time_t start)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hour_latch_seed</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3cbf613cf79116cd37b00238914036f8</anchor>
      <arglist>(HourLatch *latch, time_t start)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>moment.c</name>
    <path>src/c/core/clock/</path>
    <filename>moment_8c.html</filename>
    <includes id="moment_8h" name="moment.h" local="yes" import="no" module="no" objc="no">clock/moment.h</includes>
    <includes id="date_8h" name="date.h" local="yes" import="no" module="no" objc="no">clock/date.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>MINUTES_A_DAY</name>
      <anchorfile>moment_8c.html</anchorfile>
      <anchor>a62d83c937a1a446d905649300924527f</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>MomentKind</type>
      <name>moment_kind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4a45fb855811614de74272326bfb5283</anchor>
      <arglist>(MomentParts at, MomentParts now)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>moment.h</name>
    <path>src/c/core/clock/</path>
    <filename>moment_8h.html</filename>
    <class kind="struct">MomentParts</class>
    <member kind="enumeration">
      <type></type>
      <name>MomentKind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa4585d1e070290c497282bd25f5e4b70</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>MOMENT_CLOCK</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaa4585d1e070290c497282bd25f5e4b70a0c79aa52995e4bea11aca4b2aa22b39b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>MOMENT_WEEKDAY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaa4585d1e070290c497282bd25f5e4b70a20fd722e3b5cfc45f2ba2389e5c05015</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>MOMENT_DATE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaa4585d1e070290c497282bd25f5e4b70a84851846ec9ef41a7c721e014ac71ac0</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>MomentKind</type>
      <name>moment_kind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4a45fb855811614de74272326bfb5283</anchor>
      <arglist>(MomentParts at, MomentParts now)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>moon.c</name>
    <path>src/c/core/clock/</path>
    <filename>moon_8c.html</filename>
    <includes id="moon_8h" name="moon.h" local="yes" import="no" module="no" objc="no">clock/moon.h</includes>
    <member kind="function">
      <type>int32_t</type>
      <name>moon_age_sec</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf635be67f90fcbcc72361db3e1b899e0</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>moon_glyph_index</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga83dfa9388ce19b76dd9f18ffc9135a67</anchor>
      <arglist>(time_t utc, int count)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>moon_illumination_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa3fa4262c82f6312ffc7ac9a36ad08e1</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>moon_days_to_phase</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3c81c549c8dfe4c2751f023abfe727b7</anchor>
      <arglist>(time_t utc, bool to_full)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>moon_phase_name</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6a99ed843383ec7d057306db91bb91fc</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>moon.h</name>
    <path>src/c/core/clock/</path>
    <filename>moon_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>MOON_SYNODIC_SEC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga550e4dc38f3305d3ad3dcd0dd394de94</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>MOON_EPOCH_UTC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf586f63d0905b47c9548a10f0310bc81</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>int32_t</type>
      <name>moon_age_sec</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf635be67f90fcbcc72361db3e1b899e0</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>moon_glyph_index</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga83dfa9388ce19b76dd9f18ffc9135a67</anchor>
      <arglist>(time_t utc, int count)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>moon_illumination_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa3fa4262c82f6312ffc7ac9a36ad08e1</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>moon_phase_name</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6a99ed843383ec7d057306db91bb91fc</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>moon_days_to_phase</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3c81c549c8dfe4c2751f023abfe727b7</anchor>
      <arglist>(time_t utc, bool to_full)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>nightsched.c</name>
    <path>src/c/core/clock/</path>
    <filename>nightsched_8c.html</filename>
    <includes id="nightsched_8h" name="nightsched.h" local="yes" import="no" module="no" objc="no">nightsched.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>DAY_MINUTES</name>
      <anchorfile>nightsched_8c.html</anchorfile>
      <anchor>a27eb45d73274b31b564ec5e27236b745</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>is_reading</name>
      <anchorfile>nightsched_8c.html</anchorfile>
      <anchor>a840b33a21a7d32f781afb123a040d488</anchor>
      <arglist>(int minute)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>clock_window_contains</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga284e05094c9084b2fca021122f13488d</anchor>
      <arglist>(int start, int end, int now)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>night_schedule_active</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab655e624866f012b97621268f0038504</anchor>
      <arglist>(int mode, int now, int rise, int set, int fixed_start, int fixed_end, bool have_night)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>nightsched.h</name>
    <path>src/c/core/clock/</path>
    <filename>nightsched_8h.html</filename>
    <member kind="enumeration">
      <type></type>
      <name>NightSchedMode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga90cd678ac8db70a4a741a5ef04cd8793</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>NIGHT_SCHED_OFF</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga90cd678ac8db70a4a741a5ef04cd8793a6a8c99fc2f822c3b640066f69ce2d997</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>NIGHT_SCHED_SOLAR</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga90cd678ac8db70a4a741a5ef04cd8793a0ff4de0039a79b3e04a3052f98707a73</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>NIGHT_SCHED_FIXED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga90cd678ac8db70a4a741a5ef04cd8793a8c275a9c35ee2c3bb0d2875a56b2b8be</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>clock_window_contains</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga284e05094c9084b2fca021122f13488d</anchor>
      <arglist>(int start, int end, int now)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>night_schedule_active</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab655e624866f012b97621268f0038504</anchor>
      <arglist>(int mode, int now, int rise, int set, int fixed_start, int fixed_end, bool have_night)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>progress.c</name>
    <path>src/c/core/clock/</path>
    <filename>progress_8c.html</filename>
    <includes id="progress_8h" name="progress.h" local="yes" import="no" module="no" objc="no">clock/progress.h</includes>
    <includes id="date_8h" name="date.h" local="yes" import="no" module="no" objc="no">clock/date.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SECS_PER_HOUR</name>
      <anchorfile>progress_8c.html</anchorfile>
      <anchor>a11528d10d5838afd2d0ec2f5841167cf</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SECS_PER_DAY</name>
      <anchorfile>progress_8c.html</anchorfile>
      <anchor>ae6bc10904b2b09a717f1fb81cce017de</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>pct_of_seconds</name>
      <anchorfile>progress_8c.html</anchorfile>
      <anchor>ac81de3f7175d7bd96a7baa99a7229f55</anchor>
      <arglist>(int elapsed, int total)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>seconds_into_day</name>
      <anchorfile>progress_8c.html</anchorfile>
      <anchor>a3b2bd2f1145e1751f5301f0b16cd350d</anchor>
      <arglist>(int hour, int min, int sec)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>days_in_year</name>
      <anchorfile>progress_8c.html</anchorfile>
      <anchor>ab9e7e886db7dfb5d89979f28163f7d98</anchor>
      <arglist>(int year)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_week_day</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaff5cdd910a113d27b46c4eafa496dfe3</anchor>
      <arglist>(int wday, int week_start)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_hour_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga777b59997a33ba58edb2a35718d46514</anchor>
      <arglist>(int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_day_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9f5c5d51357cdff2c044a22b5daa96d8</anchor>
      <arglist>(int hour, int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_week_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac822689c2904663255c09ddb723a262b</anchor>
      <arglist>(int wday, int week_start, int hour, int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_year_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaba8a9ff681b5347fdfe7ece5ca772dc1</anchor>
      <arglist>(int year, int yday, int hour, int min, int sec)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>progress.h</name>
    <path>src/c/core/clock/</path>
    <filename>progress_8h.html</filename>
    <member kind="function">
      <type>int</type>
      <name>progress_hour_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga777b59997a33ba58edb2a35718d46514</anchor>
      <arglist>(int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_day_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9f5c5d51357cdff2c044a22b5daa96d8</anchor>
      <arglist>(int hour, int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_week_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac822689c2904663255c09ddb723a262b</anchor>
      <arglist>(int wday, int week_start, int hour, int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_year_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaba8a9ff681b5347fdfe7ece5ca772dc1</anchor>
      <arglist>(int year, int yday, int hour, int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_week_day</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaff5cdd910a113d27b46c4eafa496dfe3</anchor>
      <arglist>(int wday, int week_start)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>rotate.c</name>
    <path>src/c/core/clock/</path>
    <filename>rotate_8c.html</filename>
    <includes id="rotate_8h" name="rotate.h" local="yes" import="no" module="no" objc="no">rotate.h</includes>
    <member kind="function">
      <type>int</type>
      <name>rotate_index</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2c930ac9149442ad63c57a55927f6090</anchor>
      <arglist>(int year, int yday, int hour, int minute, int interval_min, int count)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>rotate.h</name>
    <path>src/c/core/clock/</path>
    <filename>rotate_8h.html</filename>
    <member kind="function">
      <type>int</type>
      <name>rotate_index</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2c930ac9149442ad63c57a55927f6090</anchor>
      <arglist>(int year, int yday, int hour, int minute, int interval_min, int count)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>solar.c</name>
    <path>src/c/core/clock/</path>
    <filename>solar_8c.html</filename>
    <includes id="solar_8h" name="solar.h" local="yes" import="no" module="no" objc="no">clock/solar.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>MINUTES_PER_DAY</name>
      <anchorfile>solar_8c.html</anchorfile>
      <anchor>ae0f73032b15f3188a50b86f793afb7ab</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>have_all</name>
      <anchorfile>solar_8c.html</anchorfile>
      <anchor>a854b4a35a11cda25892a46e24e0b8e0c</anchor>
      <arglist>(int rise, int set, int now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>forward</name>
      <anchorfile>solar_8c.html</anchorfile>
      <anchor>abc2880e1e3accfcb789382afc39f0a78</anchor>
      <arglist>(int from, int to)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>solar_day_progress</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac982a31420ab76dbaa86ab1885c065ad</anchor>
      <arglist>(int rise, int set, int now)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>solar_night_progress</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaee0b6058425e523d5393b77aceb34a54</anchor>
      <arglist>(int rise, int set, int now)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>solar_next_event</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga974fb27e5854c3558a46a423c0e9e621</anchor>
      <arglist>(int rise, int set, int now, bool *is_sunrise)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>solar.h</name>
    <path>src/c/core/clock/</path>
    <filename>solar_8h.html</filename>
    <member kind="function">
      <type>int</type>
      <name>solar_day_progress</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac982a31420ab76dbaa86ab1885c065ad</anchor>
      <arglist>(int rise, int set, int now)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>solar_night_progress</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaee0b6058425e523d5393b77aceb34a54</anchor>
      <arglist>(int rise, int set, int now)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>solar_next_event</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga974fb27e5854c3558a46a423c0e9e621</anchor>
      <arglist>(int rise, int set, int now, bool *is_sunrise)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>tide.c</name>
    <path>src/c/core/clock/</path>
    <filename>tide_8c.html</filename>
    <includes id="tide_8h" name="tide.h" local="yes" import="no" module="no" objc="no">clock/tide.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>TIDE_HALF_CUBE</name>
      <anchorfile>tide_8c.html</anchorfile>
      <anchor>a2e50a77e24ea998f7daa2c19b5fab863</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int32_t</type>
      <name>phase</name>
      <anchorfile>tide_8c.html</anchorfile>
      <anchor>a08bf10e5ba17a2c669e2cc0a45d7bfaa</anchor>
      <arglist>(int32_t minutes)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>tide_level</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9ca1c1d9a5df71a89fc61da050ca3b8d</anchor>
      <arglist>(int32_t minutes)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>tide_rising</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga910d5986818e759ad59e4e50cefdbe8f</anchor>
      <arglist>(int32_t minutes)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>tide.h</name>
    <path>src/c/core/clock/</path>
    <filename>tide_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>TIDE_PERIOD_MIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa01e1adc5b81c1d2cc14f870a42e5f3f</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>tide_level</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9ca1c1d9a5df71a89fc61da050ca3b8d</anchor>
      <arglist>(int32_t minutes)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>tide_rising</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga910d5986818e759ad59e4e50cefdbe8f</anchor>
      <arglist>(int32_t minutes)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>time_config.c</name>
    <path>src/c/core/clock/</path>
    <filename>time__config_8c.html</filename>
    <includes id="time__config_8h" name="time_config.h" local="yes" import="no" module="no" objc="no">clock/time_config.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>TICKER_MINUTE</name>
      <anchorfile>time__config_8c.html</anchorfile>
      <anchor>a6a7b0f60a670761ef50432d850a63bb9</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>TICKER_HOUR</name>
      <anchorfile>time__config_8c.html</anchorfile>
      <anchor>a1a60795ae79f732fcb635dfe31758d7c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>TICKER_BEATS</name>
      <anchorfile>time__config_8c.html</anchorfile>
      <anchor>a7b9f8c1a80d131db21863fc95b3a0c21</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>tickers</name>
      <anchorfile>time__config_8c.html</anchorfile>
      <anchor>aa4bf40dd2ef63cd10ed333016824e1d1</anchor>
      <arglist>(TimeConfig cfg)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>time_config_same_tickers</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafdebf69530ed918eaeb2fb2e00b7e154</anchor>
      <arglist>(TimeConfig a, TimeConfig b)</arglist>
    </member>
    <member kind="function">
      <type>TimeConfig</type>
      <name>time_config_reconfigured</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga97a3a19c7df73172fc1ef49f4784a479</anchor>
      <arglist>(TimeConfig cfg, bool pinned)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>time_config_reconfigure</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga23e87de26014fa5fd1b5644213852011</anchor>
      <arglist>(TimeConfig *running, TimeConfig cfg, bool pinned)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>time_config.h</name>
    <path>src/c/core/clock/</path>
    <filename>time__config_8h.html</filename>
    <class kind="struct">TimeConfig</class>
    <member kind="function">
      <type>bool</type>
      <name>time_config_same_tickers</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafdebf69530ed918eaeb2fb2e00b7e154</anchor>
      <arglist>(TimeConfig a, TimeConfig b)</arglist>
    </member>
    <member kind="function">
      <type>TimeConfig</type>
      <name>time_config_reconfigured</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga97a3a19c7df73172fc1ef49f4784a479</anchor>
      <arglist>(TimeConfig cfg, bool pinned)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>time_config_reconfigure</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga23e87de26014fa5fd1b5644213852011</anchor>
      <arglist>(TimeConfig *running, TimeConfig cfg, bool pinned)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>timeband.c</name>
    <path>src/c/core/clock/</path>
    <filename>timeband_8c.html</filename>
    <includes id="timeband_8h" name="timeband.h" local="yes" import="no" module="no" objc="no">clock/timeband.h</includes>
    <includes id="scale_8h" name="scale.h" local="yes" import="no" module="no" objc="no">math/scale.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SECONDS_PER_MINUTE</name>
      <anchorfile>timeband_8c.html</anchorfile>
      <anchor>ae5e089b553f791f79d02046ff63f3cdb</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>wrap_day</name>
      <anchorfile>timeband_8c.html</anchorfile>
      <anchor>a53741af02acdd92c6c86ff7ec2e9656b</anchor>
      <arglist>(int minutes)</arglist>
    </member>
    <member kind="function">
      <type>TimeBand</type>
      <name>timeband_full_day</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2e4ca30c1616284c941596b66bcc6158</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>TimeBand</type>
      <name>timeband_from_hour</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga1e2241cf9d353b6c48f57c9e49dbcbe9</anchor>
      <arglist>(int base_hour, int span_min)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>timeband_offset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac788ab450b30bbb9e4c0c16e2a96d1de</anchor>
      <arglist>(TimeBand band, int minute_of_day)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>timeband_pos_offset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga464dfe5bbece0af2f5539d0616fd7643</anchor>
      <arglist>(TimeBand band, int length, int offset_min)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>timeband_clip</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0a00805862511df587e96edc9083c7da</anchor>
      <arglist>(TimeBand band, time_t window_epoch, time_t start, time_t end, TimeBandSpan *out)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>timeband_clip_daily</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7ec5edf0ceeb305eed2d84da3130a0ba</anchor>
      <arglist>(TimeBand band, int from_min, int to_min, TimeBandSpan *out, int max_out)</arglist>
    </member>
    <member kind="function">
      <type>time_t</type>
      <name>timeband_window_epoch</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga63e7a4d00b37b74522dc6eaab727b6f8</anchor>
      <arglist>(TimeBand band, time_t now, int now_min)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>timeband.h</name>
    <path>src/c/core/clock/</path>
    <filename>timeband_8h.html</filename>
    <class kind="struct">TimeBand</class>
    <class kind="struct">TimeBandSpan</class>
    <member kind="define">
      <type>#define</type>
      <name>TIMEBAND_DAY_MINUTES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad3c2b297779efc19aa0c02f2e8635917</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>TimeBand</type>
      <name>timeband_full_day</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2e4ca30c1616284c941596b66bcc6158</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>TimeBand</type>
      <name>timeband_from_hour</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga1e2241cf9d353b6c48f57c9e49dbcbe9</anchor>
      <arglist>(int base_hour, int span_min)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>timeband_offset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac788ab450b30bbb9e4c0c16e2a96d1de</anchor>
      <arglist>(TimeBand band, int minute_of_day)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>timeband_pos_offset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga464dfe5bbece0af2f5539d0616fd7643</anchor>
      <arglist>(TimeBand band, int length, int offset_min)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>timeband_clip</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0a00805862511df587e96edc9083c7da</anchor>
      <arglist>(TimeBand band, time_t window_epoch, time_t start, time_t end, TimeBandSpan *out)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>timeband_clip_daily</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7ec5edf0ceeb305eed2d84da3130a0ba</anchor>
      <arglist>(TimeBand band, int from_min, int to_min, TimeBandSpan *out, int max_out)</arglist>
    </member>
    <member kind="function">
      <type>time_t</type>
      <name>timeband_window_epoch</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga63e7a4d00b37b74522dc6eaab727b6f8</anchor>
      <arglist>(TimeBand band, time_t now, int now_min)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>weekday.c</name>
    <path>src/c/core/clock/</path>
    <filename>weekday_8c.html</filename>
    <includes id="weekday_8h" name="weekday.h" local="yes" import="no" module="no" objc="no">clock/weekday.h</includes>
    <member kind="function">
      <type>const char *</type>
      <name>weekday_short</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadccedafdeb6e437c664e8426bfd9812b</anchor>
      <arglist>(int wday)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>weekday.h</name>
    <path>src/c/core/clock/</path>
    <filename>weekday_8h.html</filename>
    <member kind="function">
      <type>const char *</type>
      <name>weekday_short</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadccedafdeb6e437c664e8426bfd9812b</anchor>
      <arglist>(int wday)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>zone_setting.c</name>
    <path>src/c/core/clock/</path>
    <filename>zone__setting_8c.html</filename>
    <includes id="zone__setting_8h" name="zone_setting.h" local="yes" import="no" module="no" objc="no">clock/zone_setting.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>zone_setting_is_set</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga48a1bec6aa209e10ce939af6b9d53222</anchor>
      <arglist>(const char *value)</arglist>
    </member>
    <member kind="function">
      <type>int16_t</type>
      <name>zone_setting_offset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6654376c135443aa4f6756f406340f02</anchor>
      <arglist>(const char *value)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>zone_setting_label</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9f625161eafd8ce62405cce899c8ff80</anchor>
      <arglist>(const char *value)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>zone_setting.h</name>
    <path>src/c/core/clock/</path>
    <filename>zone__setting_8h.html</filename>
    <member kind="function">
      <type>bool</type>
      <name>zone_setting_is_set</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga48a1bec6aa209e10ce939af6b9d53222</anchor>
      <arglist>(const char *value)</arglist>
    </member>
    <member kind="function">
      <type>int16_t</type>
      <name>zone_setting_offset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6654376c135443aa4f6756f406340f02</anchor>
      <arglist>(const char *value)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>zone_setting_label</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9f625161eafd8ce62405cce899c8ff80</anchor>
      <arglist>(const char *value)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>goal_latch.c</name>
    <path>src/c/core/health/</path>
    <filename>goal__latch_8c.html</filename>
    <includes id="goal__latch_8h" name="goal_latch.h" local="yes" import="no" module="no" objc="no">health/goal_latch.h</includes>
    <member kind="function">
      <type>uint8_t</type>
      <name>goal_latch_update</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga69f228c432109fc798b2eb1a81e4c391</anchor>
      <arglist>(GoalLatch *latch, int day, const int readings[GOAL_LATCH_COUNT], const int targets[GOAL_LATCH_COUNT])</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>goal_latch.h</name>
    <path>src/c/core/health/</path>
    <filename>goal__latch_8h.html</filename>
    <class kind="struct">GoalLatch</class>
    <member kind="define">
      <type>#define</type>
      <name>GOAL_LATCH_BIT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga28950c5df4ab807d7d67670be557c6a6</anchor>
      <arglist>(goal)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOAL_LATCH_EMPTY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gabcf2faf3c7b9b8317e27def352a2baa6</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>GoalLatchGoal</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7b98b8d053da1e5e427ee85865aa164b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_LATCH_STEPS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7b98b8d053da1e5e427ee85865aa164ba2b5fb3c246dd8bb2ce7500002f2275ae</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_LATCH_CALORIES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7b98b8d053da1e5e427ee85865aa164baab050e5c8ce6442dc2f80a046b973c13</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_LATCH_DISTANCE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7b98b8d053da1e5e427ee85865aa164ba9bbe2015af481b16ea0936b2cf59a489</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_LATCH_ACTIVE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7b98b8d053da1e5e427ee85865aa164ba0c8c56df75ba916cf3079e5b0cec7b02</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_LATCH_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7b98b8d053da1e5e427ee85865aa164ba52eb11f8e55323f16922c2ce62908906</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>goal_latch_update</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga69f228c432109fc798b2eb1a81e4c391</anchor>
      <arglist>(GoalLatch *latch, int day, const int readings[GOAL_LATCH_COUNT], const int targets[GOAL_LATCH_COUNT])</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>goal_vibe_pattern.c</name>
    <path>src/c/core/health/</path>
    <filename>goal__vibe__pattern_8c.html</filename>
    <includes id="goal__vibe__pattern_8h" name="goal_vibe_pattern.h" local="yes" import="no" module="no" objc="no">health/goal_vibe_pattern.h</includes>
    <member kind="function">
      <type>GoalVibeKind</type>
      <name>goal_vibe_pattern_kind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga194d670c0cb59a0cd7826e2bb3b15ead</anchor>
      <arglist>(const char *pick)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>clamp_step</name>
      <anchorfile>goal__vibe__pattern_8c.html</anchorfile>
      <anchor>aea1764991c9e00df234fac6b8e79ec82</anchor>
      <arglist>(uint32_t value)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goal_vibe_pattern_parse</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga53d668bbd2ebdbe269acceb161a9f223</anchor>
      <arglist>(const char *text, uint32_t *out, int capacity)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>goal_vibe_pattern.h</name>
    <path>src/c/core/health/</path>
    <filename>goal__vibe__pattern_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>GOAL_VIBE_PATTERN_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac243a4f6f24739af981d774ec0239a18</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOAL_VIBE_PATTERN_MIN_MS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab54a874b6049feca8ae295ccb128b029</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOAL_VIBE_PATTERN_MAX_MS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaba4f24cfae659b3e529708a6f70c61c3</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>GoalVibeKind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae7e078308f50a757752f931a40ca9d0a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_NONE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aabd3b3b42cd08ae79230f6d576d6412d8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_SHORT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aa0e006ae6aa83ed1835c0bf7a56899b3f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_LONG</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aa1771dff8456963d3dfbfd7b25a6adeed</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_DOUBLE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aa24a749dff25eb1115d2b7b4a8263fc79</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_CUSTOM</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aaee115debe7704d7fa2602f4186843875</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_LIST</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aa81e48d38494e60b9591907b81c5e89b2</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>GoalVibeKind</type>
      <name>goal_vibe_pattern_kind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga194d670c0cb59a0cd7826e2bb3b15ead</anchor>
      <arglist>(const char *pick)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goal_vibe_pattern_parse</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga53d668bbd2ebdbe269acceb161a9f223</anchor>
      <arglist>(const char *text, uint32_t *out, int capacity)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>goals.c</name>
    <path>src/c/core/health/</path>
    <filename>goals_8c.html</filename>
    <includes id="goals_8h" name="goals.h" local="yes" import="no" module="no" objc="no">health/goals.h</includes>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>goal_at</name>
      <anchorfile>goals_8c.html</anchorfile>
      <anchor>a22694a347b9d7d76cf428fa274a1ae79</anchor>
      <arglist>(const int16_t *table, uint8_t count, uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_steps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga939207e2d703833e67cbf48382d0b193</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_distance_m</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga945d507078b2a1f1bcffb2d1bfaff6f5</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_calories</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab5c0649f6d8925d8d5cb553a21570d3b</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_active_min</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga279f4876566255df40de92a7d4fc2ffb</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_sleep_min</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8e28810a14d36a4ca94f3edf51d6f2bb</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_hr_limit</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad0ddb61383b9a9bcd75c95f13ea1a8f7</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const int16_t</type>
      <name>s_steps</name>
      <anchorfile>goals_8c.html</anchorfile>
      <anchor>a51761b810364e32dca06e45df6c140ed</anchor>
      <arglist>[]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const int16_t</type>
      <name>s_distance_m</name>
      <anchorfile>goals_8c.html</anchorfile>
      <anchor>a6658312a7158aac2e2b485fbeafac80e</anchor>
      <arglist>[]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const int16_t</type>
      <name>s_calories</name>
      <anchorfile>goals_8c.html</anchorfile>
      <anchor>ab4b957ca34aed100b129f45501e6a8e3</anchor>
      <arglist>[]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const int16_t</type>
      <name>s_active_min</name>
      <anchorfile>goals_8c.html</anchorfile>
      <anchor>a63f094770bba938f7e3da5b2bcccd0e8</anchor>
      <arglist>[]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const int16_t</type>
      <name>s_sleep_h</name>
      <anchorfile>goals_8c.html</anchorfile>
      <anchor>a58dc799937a849ec40d39be07d13bf8e</anchor>
      <arglist>[]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const int16_t</type>
      <name>s_hr_limits</name>
      <anchorfile>goals_8c.html</anchorfile>
      <anchor>ad73c96fd98656fc25c74a3891793d99b</anchor>
      <arglist>[]</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>goals.h</name>
    <path>src/c/core/health/</path>
    <filename>goals_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_STEPS_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga81537884077e3b192bd08a30c00059f6</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_DISTANCE_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga78f05df0753fd059e6071abb1fd9b4f2</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_CALORIES_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gababbb2d611b78a66c6555ba6deb9c311</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_ACTIVE_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9aa2223ab51a75abd6ea2770d3b5b306</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_SLEEP_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa47b70e875f3592b0e9282c2052c97e1</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_HR_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac1411d018ff4bd6f7fc23ec4b5be7b65</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_steps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga939207e2d703833e67cbf48382d0b193</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_distance_m</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga945d507078b2a1f1bcffb2d1bfaff6f5</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_calories</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab5c0649f6d8925d8d5cb553a21570d3b</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_active_min</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga279f4876566255df40de92a7d4fc2ffb</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_sleep_min</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8e28810a14d36a4ca94f3edf51d6f2bb</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_hr_limit</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad0ddb61383b9a9bcd75c95f13ea1a8f7</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hr_day.c</name>
    <path>src/c/core/health/</path>
    <filename>hr__day_8c.html</filename>
    <includes id="hr__day_8h" name="hr_day.h" local="yes" import="no" module="no" objc="no">hr_day.h</includes>
    <member kind="function">
      <type>void</type>
      <name>hr_day_clear</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga10a8d6b3da25bae2446917c4d2926172</anchor>
      <arglist>(HrDay *day)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hr_day_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3d58235334983237da2d42be7603056a</anchor>
      <arglist>(HrDay *day, int hour, int bpm)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hr_day_hour_avg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9e6cbd7e421ca0ebd91abd4389a09e0c</anchor>
      <arglist>(const HrDay *day, int hour)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hr_day_stats</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga66d1f37711cadadbbcc9d15f90fef1cf</anchor>
      <arglist>(const HrDay *day, int *low, int *avg, int *high)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hr_day.h</name>
    <path>src/c/core/health/</path>
    <filename>hr__day_8h.html</filename>
    <class kind="struct">HrHour</class>
    <class kind="struct">HrDay</class>
    <member kind="define">
      <type>#define</type>
      <name>HR_DAY_HOURS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae3dd69cb6828ef994edacf5f710a0707</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hr_day_clear</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga10a8d6b3da25bae2446917c4d2926172</anchor>
      <arglist>(HrDay *day)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hr_day_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3d58235334983237da2d42be7603056a</anchor>
      <arglist>(HrDay *day, int hour, int bpm)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hr_day_hour_avg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9e6cbd7e421ca0ebd91abd4389a09e0c</anchor>
      <arglist>(const HrDay *day, int hour)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hr_day_stats</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga66d1f37711cadadbbcc9d15f90fef1cf</anchor>
      <arglist>(const HrDay *day, int *low, int *avg, int *high)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hrv_choices.c</name>
    <path>src/c/core/health/</path>
    <filename>hrv__choices_8c.html</filename>
    <includes id="hrv__choices_8h" name="hrv_choices.h" local="yes" import="no" module="no" objc="no">health/hrv_choices.h</includes>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>choice_at</name>
      <anchorfile>hrv__choices_8c.html</anchorfile>
      <anchor>a2f5f4d77e3e44f1cd80e099a26c21c8e</anchor>
      <arglist>(const int16_t *table, uint8_t count, uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_choice_still_mg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga281f49336b39ea8e2930d08685ced03f</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_choice_walk_steps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab1506acb505e178caeda4aaac3081785</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_choice_settle_gaps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad665999158a0dd550e47f12b8a5d0ebb</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>HrvConfig</type>
      <name>hrv_config_from</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3d0ac8fe412d61e81ca5617a9beac368</anchor>
      <arglist>(HrvSettings picks)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const int16_t</type>
      <name>s_still_mg</name>
      <anchorfile>hrv__choices_8c.html</anchorfile>
      <anchor>ad8ba077080d24796c2a4931820389dbe</anchor>
      <arglist>[]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const int16_t</type>
      <name>s_walk_steps</name>
      <anchorfile>hrv__choices_8c.html</anchorfile>
      <anchor>a85815838221c4e1a9c029013efc98edb</anchor>
      <arglist>[]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const int16_t</type>
      <name>s_settle_gaps</name>
      <anchorfile>hrv__choices_8c.html</anchorfile>
      <anchor>a27dd4f2a8f8c5b57830f99a140856467</anchor>
      <arglist>[]</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hrv_choices.h</name>
    <path>src/c/core/health/</path>
    <filename>hrv__choices_8h.html</filename>
    <includes id="hrv__log_8h" name="hrv_log.h" local="yes" import="no" module="no" objc="no">health/hrv_log.h</includes>
    <class kind="struct">HrvSettings</class>
    <class kind="struct">HrvConfig</class>
    <member kind="define">
      <type>#define</type>
      <name>HRV_STILL_CHOICES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2e4a3a8b7c89be03201f7bcec8866633</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_WALK_CHOICES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gabffb88b9f1bdf1a9183d0acbe4d1a983</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_SETTLE_CHOICES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaaa7efcce2fa2fb7c7b346a180a5f4986</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_choice_still_mg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga281f49336b39ea8e2930d08685ced03f</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_choice_walk_steps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab1506acb505e178caeda4aaac3081785</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_choice_settle_gaps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad665999158a0dd550e47f12b8a5d0ebb</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>HrvConfig</type>
      <name>hrv_config_from</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3d0ac8fe412d61e81ca5617a9beac368</anchor>
      <arglist>(HrvSettings picks)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hrv_log.c</name>
    <path>src/c/core/health/</path>
    <filename>hrv__log_8c.html</filename>
    <includes id="hrv__log_8h" name="hrv_log.h" local="yes" import="no" module="no" objc="no">health/hrv_log.h</includes>
    <member kind="function">
      <type>void</type>
      <name>hrv_log_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga50ef6e3a945c258e4fc83bb1929a83da</anchor>
      <arglist>(HrvLog *log)</arglist>
    </member>
    <member kind="function">
      <type>HrvState</type>
      <name>hrv_log_state_of</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf48d364de1b0985d9d0206b1023922a7</anchor>
      <arglist>(int motion_score, int steps, uint16_t still_mg, uint16_t walk_steps)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_counts</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga248f18e06ef62e0e1d10e772f767a5b9</anchor>
      <arglist>(HrvState state, HrvCount count)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_roll_day</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9f583fc30f55e7e82457e3fef5bbeb7b</anchor>
      <arglist>(HrvLog *log, int32_t day)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_log_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae0bb96d786cefdddabe9708b30b409c5</anchor>
      <arglist>(HrvLog *log, int ms, uint32_t now_min, int32_t day, int minute_of_day, HrvState state, bool asleep)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_log_count</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa5780e28f269349f66933da35d0ba821</anchor>
      <arglist>(const HrvLog *log)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_get</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac6bf1a23fcf5966f02387bc150c8a9fd</anchor>
      <arglist>(const HrvLog *log, int back, int *ms, uint32_t *at_min, uint8_t *flags)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_log_hour_avg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3f51dbfb1a7c497a93a39bf61faa7ee5</anchor>
      <arglist>(const HrvLog *log, int hour)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_log_today</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2361e1061a377a432e5ef300f78e6b4c</anchor>
      <arglist>(const HrvLog *log, int *low_ms, int *avg_ms, int *high_ms)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_log_night_avg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0ea30c8342186116f4422246ff53b6ca</anchor>
      <arglist>(const HrvLog *log)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_last</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga484d26e50432a4d931eb57316576def6</anchor>
      <arglist>(const HrvLog *log, HrvState state, int *ms, uint32_t *at_min)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hrv_log.h</name>
    <path>src/c/core/health/</path>
    <filename>hrv__log_8h.html</filename>
    <class kind="struct">HrvBurst</class>
    <class kind="struct">HrvLog</class>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_SLOTS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaef8d372067c4fa13a781401cef30d6dd</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_HOURS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga24d8afb395355e1268c709cbcb6ac136</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_MS_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae62e193a45f5e99b5c7f083ae69f3079</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_NIGHT_GAP_MIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga46a85f845d87d94530bb5f06187f2458</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_NAP_FROM_MIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga300b215938ab954e0d365a5a447ba108</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_NAP_UNTIL_MIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3c96ec630f977cb0eab583f999c74c29</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_WALK_STEPS_DEFAULT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad46f32990b5080141609508a2f406f7c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_RECENT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga29d5cfdac8f3395b7cb700ab9408c1d6</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_ASLEEP</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga63f3ed0e45cc4da29578aad101c2c414</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_STATE_MASK</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga24a559688bccfd57843cf956f5b5766b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>HrvState</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae63b8153c70e7611881a2e05bec214a7</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_STATE_STILL</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae63b8153c70e7611881a2e05bec214a7a9213062236e43045db311812a26aaf1b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_STATE_BUSY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae63b8153c70e7611881a2e05bec214a7af27f31cad3ac4a0abd28c786cd30da8f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_STATE_WALKING</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae63b8153c70e7611881a2e05bec214a7a1c8df711fdc3517bfabac5e9412fda1c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>HrvCount</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7e84a97be9f69040bef94b003e32be1a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_COUNT_NOT_WALKING</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7e84a97be9f69040bef94b003e32be1aa4ccd07016c8f8f331da2df6f72663ffc</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_COUNT_STILL</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7e84a97be9f69040bef94b003e32be1aa3740bb5c8f987a4fc9163cd79f38a5d8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_COUNT_ANY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7e84a97be9f69040bef94b003e32be1aa70bb5f3e759fd417f790fa29180c301f</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_log_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga50ef6e3a945c258e4fc83bb1929a83da</anchor>
      <arglist>(HrvLog *log)</arglist>
    </member>
    <member kind="function">
      <type>HrvState</type>
      <name>hrv_log_state_of</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf48d364de1b0985d9d0206b1023922a7</anchor>
      <arglist>(int motion_score, int steps, uint16_t still_mg, uint16_t walk_steps)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_counts</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga248f18e06ef62e0e1d10e772f767a5b9</anchor>
      <arglist>(HrvState state, HrvCount count)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_log_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae0bb96d786cefdddabe9708b30b409c5</anchor>
      <arglist>(HrvLog *log, int ms, uint32_t now_min, int32_t day, int minute_of_day, HrvState state, bool asleep)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_roll_day</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9f583fc30f55e7e82457e3fef5bbeb7b</anchor>
      <arglist>(HrvLog *log, int32_t day)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_log_count</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa5780e28f269349f66933da35d0ba821</anchor>
      <arglist>(const HrvLog *log)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_get</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac6bf1a23fcf5966f02387bc150c8a9fd</anchor>
      <arglist>(const HrvLog *log, int back, int *ms, uint32_t *at_min, uint8_t *flags)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_log_hour_avg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3f51dbfb1a7c497a93a39bf61faa7ee5</anchor>
      <arglist>(const HrvLog *log, int hour)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_log_today</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2361e1061a377a432e5ef300f78e6b4c</anchor>
      <arglist>(const HrvLog *log, int *low_ms, int *avg_ms, int *high_ms)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_log_night_avg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0ea30c8342186116f4422246ff53b6ca</anchor>
      <arglist>(const HrvLog *log)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_last</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga484d26e50432a4d931eb57316576def6</anchor>
      <arglist>(const HrvLog *log, HrvState state, int *ms, uint32_t *at_min)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hrv_motion.c</name>
    <path>src/c/core/health/</path>
    <filename>hrv__motion_8c.html</filename>
    <includes id="hrv__motion_8h" name="hrv_motion.h" local="yes" import="no" module="no" objc="no">health/hrv_motion.h</includes>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>moved</name>
      <anchorfile>hrv__motion_8c.html</anchorfile>
      <anchor>a6b2127d8d7ed143a139f14f414ce2f55</anchor>
      <arglist>(int16_t now, int16_t before)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_motion_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga90849b5fc07cff2b120dc7dfc1785796</anchor>
      <arglist>(HrvMotion *motion)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_motion_push</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2d089c1610381c0c18606831554fae28</anchor>
      <arglist>(HrvMotion *motion, int16_t x_mg, int16_t y_mg, int16_t z_mg)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_motion_score</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7b2736ae74a9625bc123d925774616fb</anchor>
      <arglist>(const HrvMotion *motion)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_motion_cannot_pass</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga926738e9460f83ceedca4e1075a3595e</anchor>
      <arglist>(const HrvMotion *motion, uint16_t max_mg, uint32_t max_samples)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hrv_motion.h</name>
    <path>src/c/core/health/</path>
    <filename>hrv__motion_8h.html</filename>
    <class kind="struct">HrvMotion</class>
    <member kind="define">
      <type>#define</type>
      <name>HRV_MOTION_STILL_DEFAULT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga13618435dba1bc51f20f014a2de937bd</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_MOTION_MIN_SAMPLES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga1a2153b6e909b367d89943775c4c76e4</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_motion_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga90849b5fc07cff2b120dc7dfc1785796</anchor>
      <arglist>(HrvMotion *motion)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_motion_push</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2d089c1610381c0c18606831554fae28</anchor>
      <arglist>(HrvMotion *motion, int16_t x_mg, int16_t y_mg, int16_t z_mg)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_motion_score</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7b2736ae74a9625bc123d925774616fb</anchor>
      <arglist>(const HrvMotion *motion)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_motion_cannot_pass</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga926738e9460f83ceedca4e1075a3595e</anchor>
      <arglist>(const HrvMotion *motion, uint16_t max_mg, uint32_t max_samples)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hrv_run.c</name>
    <path>src/c/core/health/</path>
    <filename>hrv__run_8c.html</filename>
    <includes id="hrv__run_8h" name="hrv_run.h" local="yes" import="no" module="no" objc="no">health/hrv_run.h</includes>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>root_floor</name>
      <anchorfile>hrv__run_8c.html</anchorfile>
      <anchor>a583fd1918a62e97638ff34787f0155ad</anchor>
      <arglist>(uint32_t value)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_run_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga820f7ded1182d953adac970b65798571</anchor>
      <arglist>(HrvRun *run)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_run_finish</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2f4bc4b0a4b9727d00dbd5a5a4571a81</anchor>
      <arglist>(HrvRun *run)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_run_quiet</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5a9fade553546533a99efde079418e37</anchor>
      <arglist>(const HrvRun *run, uint32_t now_sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_run_push</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae74b9acde0c1bb0a850ee1b2f8763e58</anchor>
      <arglist>(HrvRun *run, uint16_t ppi_ms, uint32_t now_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_reading_stale</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga694e9c38004c250485939cbf5c33ea1f</anchor>
      <arglist>(uint32_t measured_at, uint32_t now_sec, uint16_t period_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_should_ask</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga63af7759a1aab1ce49fad20c956816f2</anchor>
      <arglist>(bool sampling, uint32_t gap_at, uint32_t asked_at, uint32_t now_sec, uint16_t period_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_hold_over</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga10fae5233f760fb6787caa3e0876836c</anchor>
      <arglist>(uint32_t held_since, uint32_t now_sec)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>hrv_settle_gaps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3ec53ad7f3196535760825f02dc2611f</anchor>
      <arglist>(uint16_t asked)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hrv_run.h</name>
    <path>src/c/core/health/</path>
    <filename>hrv__run_8h.html</filename>
    <class kind="struct">HrvRun</class>
    <member kind="define">
      <type>#define</type>
      <name>HRV_PPI_MIN_MS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaaefdc36c44d4b4bb7d75b49971dafa75</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_PPI_MAX_MS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga25c5320ce0b3cb8d6318006c39554d9c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_JUMP_PCT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaefbe63307314a051f668d64f02af5d87</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_QUIET_SEC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga59b2e0772453c9dc6f043dccff16db65</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_DIFFS_MIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf327b41b60f9c86f55e411ee317d2545</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_DIFFS_FULL</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga524644e6318004787bb4db9ecf847255</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_STALE_PERIODS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9506f432151279855933339ae78cfb91</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_STALE_MIN_SEC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga606ade592998e531ca1b4ee8336c1d51</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_HOLD_PERIOD_SEC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae821813667772afcba017bb0a1765c89</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_HOLD_MAX_SEC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5cce8c8e009bc553503dee841fa01bc3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_SETTLE_GAPS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga353a8f23c99dd39c3dbfa02708208d29</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_SETTLE_GAPS_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacd7ae320dd9f133f840d906727165648</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_run_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga820f7ded1182d953adac970b65798571</anchor>
      <arglist>(HrvRun *run)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_run_push</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae74b9acde0c1bb0a850ee1b2f8763e58</anchor>
      <arglist>(HrvRun *run, uint16_t ppi_ms, uint32_t now_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_run_quiet</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5a9fade553546533a99efde079418e37</anchor>
      <arglist>(const HrvRun *run, uint32_t now_sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_run_finish</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2f4bc4b0a4b9727d00dbd5a5a4571a81</anchor>
      <arglist>(HrvRun *run)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_reading_stale</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga694e9c38004c250485939cbf5c33ea1f</anchor>
      <arglist>(uint32_t measured_at, uint32_t now_sec, uint16_t period_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_should_ask</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga63af7759a1aab1ce49fad20c956816f2</anchor>
      <arglist>(bool sampling, uint32_t gap_at, uint32_t asked_at, uint32_t now_sec, uint16_t period_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_hold_over</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga10fae5233f760fb6787caa3e0876836c</anchor>
      <arglist>(uint32_t held_since, uint32_t now_sec)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>hrv_settle_gaps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3ec53ad7f3196535760825f02dc2611f</anchor>
      <arglist>(uint16_t asked)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hrv_shown.c</name>
    <path>src/c/core/health/</path>
    <filename>hrv__shown_8c.html</filename>
    <includes id="hrv__shown_8h" name="hrv_shown.h" local="yes" import="no" module="no" objc="no">health/hrv_shown.h</includes>
    <member kind="function">
      <type>void</type>
      <name>hrv_age_text</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6b48c51188eadfd97109362b79f6e8db</anchor>
      <arglist>(char *out, size_t n, uint32_t at_min, uint32_t now_min)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_shown</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4f7b3bca9e1d0dc1c77b8afcc4fc84a9</anchor>
      <arglist>(const HrvLog *log, int current_ms, HrvCount count, uint32_t now_min, char *after, size_t n)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>hrv_shown.h</name>
    <path>src/c/core/health/</path>
    <filename>hrv__shown_8h.html</filename>
    <includes id="hrv__log_8h" name="hrv_log.h" local="yes" import="no" module="no" objc="no">health/hrv_log.h</includes>
    <member kind="function">
      <type>void</type>
      <name>hrv_age_text</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6b48c51188eadfd97109362b79f6e8db</anchor>
      <arglist>(char *out, size_t n, uint32_t at_min, uint32_t now_min)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_shown</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4f7b3bca9e1d0dc1c77b8afcc4fc84a9</anchor>
      <arglist>(const HrvLog *log, int current_ms, HrvCount count, uint32_t now_min, char *after, size_t n)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>minute_window.c</name>
    <path>src/c/core/health/</path>
    <filename>minute__window_8c.html</filename>
    <includes id="minute__window_8h" name="minute_window.h" local="yes" import="no" module="no" objc="no">health/minute_window.h</includes>
    <member kind="function">
      <type>int</type>
      <name>minute_window_first_slot</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf7d993bee5b11fc9f9ea5918d9f7d991</anchor>
      <arglist>(time_t first_min, time_t end_min, int minutes)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>minute_window.h</name>
    <path>src/c/core/health/</path>
    <filename>minute__window_8h.html</filename>
    <member kind="function">
      <type>int</type>
      <name>minute_window_first_slot</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf7d993bee5b11fc9f9ea5918d9f7d991</anchor>
      <arglist>(time_t first_min, time_t end_min, int minutes)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>step_hours.c</name>
    <path>src/c/core/health/</path>
    <filename>step__hours_8c.html</filename>
    <includes id="step__hours_8h" name="step_hours.h" local="yes" import="no" module="no" objc="no">health/step_hours.h</includes>
    <member kind="function">
      <type>int</type>
      <name>step_hours_settled</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga998d8f2fe2b302cdff2610abd009f245</anchor>
      <arglist>(int cur_hour, int cur_min)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>step_hours.h</name>
    <path>src/c/core/health/</path>
    <filename>step__hours_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>STEP_HOURS_PER_DAY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab582a8ca15586973977cd7f48de42fa2</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>step_hours_settled</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga998d8f2fe2b302cdff2610abd009f245</anchor>
      <arglist>(int cur_hour, int cur_min)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>bytes_le.h</name>
    <path>src/c/core/io/</path>
    <filename>bytes__le_8h.html</filename>
    <member kind="function" static="yes">
      <type>static int16_t</type>
      <name>read_i16_le</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3fd54f4514af9738e081706d21fd44bc</anchor>
      <arglist>(const uint8_t *p)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int32_t</type>
      <name>read_i32_le</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7ac2e494355ca66ce8ec8bbd881e90e9</anchor>
      <arglist>(const uint8_t *p)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>callback_list.c</name>
    <path>src/c/core/io/</path>
    <filename>callback__list_8c.html</filename>
    <includes id="callback__list_8h" name="callback_list.h" local="yes" import="no" module="no" objc="no">io/callback_list.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>callback_list_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaed0238885522c47e90f7a547719983bc</anchor>
      <arglist>(CallbackList *list, CallbackListFn cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>callback_list_remove</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa1d38a3ffb6ab6b59cb850fbef1bbc60</anchor>
      <arglist>(CallbackList *list, CallbackListFn cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>callback_list_fire</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6b4dbe785f6d28d845b326a152444ddd</anchor>
      <arglist>(const CallbackList *list)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>callback_list.h</name>
    <path>src/c/core/io/</path>
    <filename>callback__list_8h.html</filename>
    <class kind="struct">CallbackList</class>
    <member kind="typedef">
      <type>void(*)</type>
      <name>CallbackListFn</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gace9c32cbf32397ccc0a34a750ce3ea68</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>callback_list_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaed0238885522c47e90f7a547719983bc</anchor>
      <arglist>(CallbackList *list, CallbackListFn cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>callback_list_remove</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa1d38a3ffb6ab6b59cb850fbef1bbc60</anchor>
      <arglist>(CallbackList *list, CallbackListFn cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>callback_list_fire</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6b4dbe785f6d28d845b326a152444ddd</anchor>
      <arglist>(const CallbackList *list)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>link_change.h</name>
    <path>src/c/core/io/</path>
    <filename>link__change_8h.html</filename>
    <class kind="struct">LinkState</class>
    <member kind="enumeration">
      <type></type>
      <name>LinkChange</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae74178abed5fae945e1364010e009448</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>LINK_SAME</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae74178abed5fae945e1364010e009448a432b1d29bb1f587e2c7bbc80f36164aa</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>LINK_DROPPED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae74178abed5fae945e1364010e009448a8d4fd3f7d66697a5ec2983845f66e644</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>LINK_RECONNECTED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae74178abed5fae945e1364010e009448a26d88e62a7d3a8a7278e8825d95f56b6</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static LinkChange</type>
      <name>link_change_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac9b21726fd911bc2a4498ef0472e0b02</anchor>
      <arglist>(LinkState *state, bool connected)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>layout_string.c</name>
    <path>src/c/core/layout/</path>
    <filename>layout__string_8c.html</filename>
    <includes id="layout__string_8h" name="layout_string.h" local="yes" import="no" module="no" objc="no">layout_string.h</includes>
    <member kind="function">
      <type>int</type>
      <name>layout_parse_int</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6de1604c8d0aab3e3a3226dccb171cce</anchor>
      <arglist>(const char **cursor)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>layout_has_any_block</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadb8a7e98c9c67c5167942ae96433c21f</anchor>
      <arglist>(const char *layout, int type_count)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>layout_string.h</name>
    <path>src/c/core/layout/</path>
    <filename>layout__string_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>LAYOUT_INT_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga19726e59e3c59c41210823d2d3dac836</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>layout_parse_int</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6de1604c8d0aab3e3a3226dccb171cce</anchor>
      <arglist>(const char **cursor)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>layout_has_any_block</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadb8a7e98c9c67c5167942ae96433c21f</anchor>
      <arglist>(const char *layout, int type_count)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>pct.c</name>
    <path>src/c/core/math/</path>
    <filename>pct_8c.html</filename>
    <includes id="pct_8h" name="pct.h" local="yes" import="no" module="no" objc="no">math/pct.h</includes>
    <member kind="function">
      <type>int</type>
      <name>pct_of</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0fa2f5ff0207c0179c689d0277bdfffd</anchor>
      <arglist>(int value, int goal)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>pct.h</name>
    <path>src/c/core/math/</path>
    <filename>pct_8h.html</filename>
    <member kind="function">
      <type>int</type>
      <name>pct_of</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0fa2f5ff0207c0179c689d0277bdfffd</anchor>
      <arglist>(int value, int goal)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>scale.c</name>
    <path>src/c/core/math/</path>
    <filename>scale_8c.html</filename>
    <includes id="scale_8h" name="scale.h" local="yes" import="no" module="no" objc="no">math/scale.h</includes>
    <member kind="function">
      <type>int</type>
      <name>clamp_int</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2a3f6820b74bffadc7d6f3b88eb4916d</anchor>
      <arglist>(int value, int lo, int hi)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>segment_width</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac01ee128d72ea0af440967d27c4de224</anchor>
      <arglist>(int total, int gap, int count)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>fraction_px</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9ed357804da26e96f0ae19aa3d02873f</anchor>
      <arglist>(int total, int num, int den)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>segments_filled</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5e3c99e7f2fade51632dd8aa3f3988f0</anchor>
      <arglist>(int level, int segments)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>plot_y</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadc6c8c4764edd2d25babbc4689eaa73b</anchor>
      <arglist>(int y0, int height, int lo, int hi, int value)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>scale.h</name>
    <path>src/c/core/math/</path>
    <filename>scale_8h.html</filename>
    <member kind="function">
      <type>int</type>
      <name>clamp_int</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2a3f6820b74bffadc7d6f3b88eb4916d</anchor>
      <arglist>(int value, int lo, int hi)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>segment_width</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac01ee128d72ea0af440967d27c4de224</anchor>
      <arglist>(int total, int gap, int count)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>fraction_px</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9ed357804da26e96f0ae19aa3d02873f</anchor>
      <arglist>(int total, int num, int den)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>segments_filled</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5e3c99e7f2fade51632dd8aa3f3988f0</anchor>
      <arglist>(int level, int segments)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>plot_y</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadc6c8c4764edd2d25babbc4689eaa73b</anchor>
      <arglist>(int y0, int height, int lo, int hi, int value)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>series.c</name>
    <path>src/c/core/math/</path>
    <filename>series_8c.html</filename>
    <includes id="series_8h" name="series.h" local="yes" import="no" module="no" objc="no">math/series.h</includes>
    <member kind="function">
      <type>int</type>
      <name>series_range</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4260de92aa2412a987a0d0ee799d5406</anchor>
      <arglist>(const uint8_t *samples, int count, uint8_t no_sample, int *lo, int *hi, int *last)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>series_max_u16</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8cc817ecf16f05e721472b4f6714943a</anchor>
      <arglist>(const uint16_t *values, int count)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>series.h</name>
    <path>src/c/core/math/</path>
    <filename>series_8h.html</filename>
    <member kind="function">
      <type>int</type>
      <name>series_range</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4260de92aa2412a987a0d0ee799d5406</anchor>
      <arglist>(const uint8_t *samples, int count, uint8_t no_sample, int *lo, int *hi, int *last)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>series_max_u16</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8cc817ecf16f05e721472b4f6714943a</anchor>
      <arglist>(const uint16_t *values, int count)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>raise_look.c</name>
    <path>src/c/core/motion/</path>
    <filename>raise__look_8c.html</filename>
    <includes id="raise__look_8h" name="raise_look.h" local="yes" import="no" module="no" objc="no">motion/raise_look.h</includes>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>tilted_between</name>
      <anchorfile>raise__look_8c.html</anchorfile>
      <anchor>a51f88bd819470b63986689b36b9c11a8</anchor>
      <arglist>(int32_t x, int32_t y, int32_t z, int32_t min_sin2, int32_t max_sin2)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>raise_look_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gabe26f41c80eaf6bf8dde456e1551f244</anchor>
      <arglist>(RaiseLook *look)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>raise_look_set_delay</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad571560799af6a77fbb0010c549ae550</anchor>
      <arglist>(RaiseLook *look, uint8_t delay)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>raise_look_take</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacf70ea68167f818483973ec794b6b131</anchor>
      <arglist>(RaiseLook *look, int32_t x, int32_t y, int32_t z, bool vibrated)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const uint8_t</type>
      <name>s_holds</name>
      <anchorfile>raise__look_8c.html</anchorfile>
      <anchor>a1e1e3753ea1b6512be211f22b8263f66</anchor>
      <arglist>[RAISE_LOOK_DELAY_COUNT]</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>raise_look.h</name>
    <path>src/c/core/motion/</path>
    <filename>raise__look_8h.html</filename>
    <class kind="struct">RaiseLook</class>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_MIN_SIN2</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga23746e479147e437c09abce8a8507d83</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_MAX_SIN2</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga788b2734a5236514dee1e1c2eaff5fa4</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_LEAVE_MIN_SIN2</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2059bf07656171f22bebf674b2418f3d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_LEAVE_MAX_SIN2</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga68ab786dea04d6b851fd276284b46ce2</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_LEAVE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9ca0bcbd85dbcb60bdc394d8f5879679</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_DELAY_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6ba163aa2f7dd7da891fd7ea4bf1795c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_DELAY_MEDIUM</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6178a1efe122920c439879dd1db1ea46</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>raise_look_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gabe26f41c80eaf6bf8dde456e1551f244</anchor>
      <arglist>(RaiseLook *look)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>raise_look_set_delay</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad571560799af6a77fbb0010c549ae550</anchor>
      <arglist>(RaiseLook *look, uint8_t delay)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>raise_look_take</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacf70ea68167f818483973ec794b6b131</anchor>
      <arglist>(RaiseLook *look, int32_t x, int32_t y, int32_t z, bool vibrated)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>role.c</name>
    <path>src/c/core/role/</path>
    <filename>role_8c.html</filename>
    <includes id="role_8h" name="role.h" local="yes" import="no" module="no" objc="no">role.h</includes>
    <includes id="nightsched_8h" name="nightsched.h" local="yes" import="no" module="no" objc="no">clock/nightsched.h</includes>
    <member kind="function">
      <type>Role</type>
      <name>role_pick</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga402c61aef6b17ca699ea0d42ebe1f1c8</anchor>
      <arglist>(bool quiet_on, bool quiet_set, bool night_on, bool night_set)</arglist>
    </member>
    <member kind="function">
      <type>Role</type>
      <name>role_now</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8210d6d587cdd2b5cdd8013fe33a6831</anchor>
      <arglist>(int mode, int now, int rise, int set, int fixed_start, int fixed_end, bool quiet_on, bool quiet_set, bool night_set)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>role.h</name>
    <path>src/c/core/role/</path>
    <filename>role_8h.html</filename>
    <member kind="enumeration">
      <type></type>
      <name>Role</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacdd79a1a4f81dd6ee5cddcb21149b951</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>ROLE_DAY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacdd79a1a4f81dd6ee5cddcb21149b951a01ba56e04901f02d0afcd73315f6c8eb</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>ROLE_NIGHT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacdd79a1a4f81dd6ee5cddcb21149b951ae389e94798afb9fed7f0cbe4e569e0b4</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>ROLE_QUIET</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacdd79a1a4f81dd6ee5cddcb21149b951afb5b202311c68c4f734aa40f047b74e0</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>Role</type>
      <name>role_pick</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga402c61aef6b17ca699ea0d42ebe1f1c8</anchor>
      <arglist>(bool quiet_on, bool quiet_set, bool night_on, bool night_set)</arglist>
    </member>
    <member kind="function">
      <type>Role</type>
      <name>role_now</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8210d6d587cdd2b5cdd8013fe33a6831</anchor>
      <arglist>(int mode, int now, int rise, int set, int fixed_start, int fixed_end, bool quiet_on, bool quiet_set, bool night_set)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>setup_code.c</name>
    <path>src/c/core/role/</path>
    <filename>setup__code_8c.html</filename>
    <includes id="setup__code_8h" name="setup_code.h" local="yes" import="no" module="no" objc="no">setup_code.h</includes>
    <includes id="layout__string_8h" name="layout_string.h" local="yes" import="no" module="no" objc="no">layout/layout_string.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SETUP_CODE_VALUE_MAX</name>
      <anchorfile>setup__code_8c.html</anchorfile>
      <anchor>a9a477868f88a498cbfe536e658ccb87d</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>read_number</name>
      <anchorfile>setup__code_8c.html</anchorfile>
      <anchor>a8be0b4f050e91e3978970a287d8e22ab</anchor>
      <arglist>(const char **cursor, int limit, char separator, uint8_t *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>setup_code_numbers</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga97845522524acfc9dce19e8047eda644</anchor>
      <arglist>(const char **cursor, const int *limits, int count, char end, uint8_t *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>setup_code.h</name>
    <path>src/c/core/role/</path>
    <filename>setup__code_8h.html</filename>
    <member kind="function">
      <type>bool</type>
      <name>setup_code_numbers</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga97845522524acfc9dce19e8047eda644</anchor>
      <arglist>(const char **cursor, const int *limits, int count, char end, uint8_t *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>preview.h</name>
    <path>src/c/core/settings/</path>
    <filename>preview_8h.html</filename>
    <class kind="struct">SettingsPreview</class>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_PREVIEW_TIMEOUT_S</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga763c7af21693df2410f188c828b6f1ef</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>SettingsMessageKind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3838bdb6be293c740361e77c78691d3d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_MESSAGE_PLAIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga3838bdb6be293c740361e77c78691d3da6bc199b7517c2da47c0d4c5d610d537e</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_MESSAGE_COMMIT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga3838bdb6be293c740361e77c78691d3dae3f19fadb52402d60746e6d615ce236b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_MESSAGE_PREVIEW</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga3838bdb6be293c740361e77c78691d3da02db03f638ef7ebabfd4790722deaf94</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_MESSAGE_END</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga3838bdb6be293c740361e77c78691d3dad32044a35369040999e8010aad186130</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>SettingsPreviewAction</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacb4368894ef3355fca3184deef5267ed</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_SAVE_IF_MOVED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267edaf8733993120d9065bfac4bbd0cda9e5e</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_SAVE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267edaba422484d36d47ef825f1b52d0932958</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_APPLY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267eda058514f558283846408140c56c276be8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_HOLD</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267edadeac064b92c557de9fd6ac29bd4a1d19</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_REVERT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267eda46459941ac2bed92a458e027056946fd</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_NOTHING</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267edae4b61a85d43fe9c901b53807c38fe755</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static SettingsMessageKind</type>
      <name>settings_preview_kind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7cba1638d53fdcbacf6bcc9591c4f9b7</anchor>
      <arglist>(bool preview_sent, int32_t preview_value, bool fresh_sent)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static SettingsPreviewAction</type>
      <name>settings_preview_take</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga65b98d0881a07bade330f3d44b43f028</anchor>
      <arglist>(SettingsPreview *preview, SettingsMessageKind kind, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>settings_preview_expired</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf58bfa742e6e2513261f422a206f85e3</anchor>
      <arglist>(const SettingsPreview *preview, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static SettingsPreviewAction</type>
      <name>settings_preview_timeout</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab5be3bb82bf67d505131ad5370978344</anchor>
      <arglist>(SettingsPreview *preview, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>settings_preview_holds_readings</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4cc690a6c2ccb6f7854f6127c1794b29</anchor>
      <arglist>(const SettingsPreview *preview)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>cstring_fit.c</name>
    <path>src/c/core/text/</path>
    <filename>cstring__fit_8c.html</filename>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <member kind="function">
      <type>void</type>
      <name>cstring_fit_whole</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga15cc96da8c311ff0c15ef54d77fc0540</anchor>
      <arglist>(char *dst, const char *src, size_t size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>copy_bounded</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2d2900400e9b136d9d176de8838c52a4</anchor>
      <arglist>(char *dst, uint8_t cap, const uint8_t *src, uint8_t len)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>cstring_is_clean</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6334eca7eb0a33cdf25b1bb9060afa35</anchor>
      <arglist>(const char *s, uint16_t size)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>cstring_setting_is_clean</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga58af7628a1a740a9fb7a220b3a472c22</anchor>
      <arglist>(const char *s, uint16_t size, const char *default_str)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>cstring_fit.h</name>
    <path>src/c/core/text/</path>
    <filename>cstring__fit_8h.html</filename>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>cstring_fit</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga48dcd72e49fa122dc562f64605efdc75</anchor>
      <arglist>(char *dst, const char *src, size_t size)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>cstring_fit_same</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga13d8bf38f7877df6836f074354b4bcb9</anchor>
      <arglist>(const char *current, const char *value, size_t size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>copy_bounded</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2d2900400e9b136d9d176de8838c52a4</anchor>
      <arglist>(char *dst, uint8_t cap, const uint8_t *src, uint8_t len)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>cstring_fit_whole</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga15cc96da8c311ff0c15ef54d77fc0540</anchor>
      <arglist>(char *dst, const char *src, size_t size)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>cstring_is_clean</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6334eca7eb0a33cdf25b1bb9060afa35</anchor>
      <arglist>(const char *s, uint16_t size)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>cstring_setting_is_clean</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga58af7628a1a740a9fb7a220b3a472c22</anchor>
      <arglist>(const char *s, uint16_t size, const char *default_str)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>number_format.c</name>
    <path>src/c/core/text/</path>
    <filename>number__format_8c.html</filename>
    <includes id="number__format_8h" name="number_format.h" local="yes" import="no" module="no" objc="no">text/number_format.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <member kind="function" static="yes">
      <type>static unsigned int</type>
      <name>magnitude_of</name>
      <anchorfile>number__format_8c.html</anchorfile>
      <anchor>a4adab5526b64c59384538f303559a94f</anchor>
      <arglist>(int value)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>number_group</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3633a279bf5254234b2a8549d98e80de</anchor>
      <arglist>(char *buffer, size_t size, int value)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_int_or_dash</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga145e042f4414e0854e809ac7c7b086ca</anchor>
      <arglist>(char *buffer, size_t size, int value, const char *fmt)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>write_scaled</name>
      <anchorfile>number__format_8c.html</anchorfile>
      <anchor>ac829949d46b00c89f2f75afc2b5a3a0b</anchor>
      <arglist>(char *out, bool negative, unsigned int scaled, uint8_t shown)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_scaled</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga013d317efc15cf0d64a159e295a11b77</anchor>
      <arglist>(char *buffer, size_t size, int value, uint8_t places, size_t width)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_hundredths</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafa9f63d99d2011c46da1397b798fc529</anchor>
      <arglist>(char *buffer, size_t size, int value)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_pct_signed</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad8460f42bd55675f97ac3b2feae4fde0</anchor>
      <arglist>(char *buffer, size_t size, int value)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const unsigned int</type>
      <name>POWERS_OF_TEN</name>
      <anchorfile>number__format_8c.html</anchorfile>
      <anchor>ab06547396031b0800e64465df1f7bf29</anchor>
      <arglist>[FMT_SCALED_PLACES_MAX+1]</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>number_format.h</name>
    <path>src/c/core/text/</path>
    <filename>number__format_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>FMT_SCALED_PLACES_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3c67c109edbbdab44304618301470a60</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>number_group</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3633a279bf5254234b2a8549d98e80de</anchor>
      <arglist>(char *buffer, size_t size, int value)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_int_or_dash</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga145e042f4414e0854e809ac7c7b086ca</anchor>
      <arglist>(char *buffer, size_t size, int value, const char *fmt)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_scaled</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga013d317efc15cf0d64a159e295a11b77</anchor>
      <arglist>(char *buffer, size_t size, int value, uint8_t places, size_t width)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_hundredths</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafa9f63d99d2011c46da1397b798fc529</anchor>
      <arglist>(char *buffer, size_t size, int value)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_pct_signed</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad8460f42bd55675f97ac3b2feae4fde0</anchor>
      <arglist>(char *buffer, size_t size, int value)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>text_case.c</name>
    <path>src/c/core/text/</path>
    <filename>text__case_8c.html</filename>
    <includes id="text__case_8h" name="text_case.h" local="yes" import="no" module="no" objc="no">text/text_case.h</includes>
    <member kind="function">
      <type>void</type>
      <name>text_to_upper</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0f128dcb6dbe22caba62e2b47c1da00a</anchor>
      <arglist>(char *s)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>text_case.h</name>
    <path>src/c/core/text/</path>
    <filename>text__case_8h.html</filename>
    <member kind="function">
      <type>void</type>
      <name>text_to_upper</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0f128dcb6dbe22caba62e2b47c1da00a</anchor>
      <arglist>(char *s)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>font_slots.c</name>
    <path>src/c/core/ui/</path>
    <filename>font__slots_8c.html</filename>
    <includes id="font__slots_8h" name="font_slots.h" local="yes" import="no" module="no" objc="no">ui/font_slots.h</includes>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>slot_in_range</name>
      <anchorfile>font__slots_8c.html</anchorfile>
      <anchor>aaba2760c52c953a22311190466860124</anchor>
      <arglist>(const FontSlots *slots, int id)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>font_slots_put</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae543e3b227da62b3b310c4c08d6190da</anchor>
      <arglist>(const FontSlots *slots, int id, void *handle, bool owned)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>put_loaded</name>
      <anchorfile>font__slots_8c.html</anchorfile>
      <anchor>a7b934562bbf80d7f857049153c8dd9ba</anchor>
      <arglist>(const FontSlots *slots, uint32_t *resources, int id, uint32_t resource, void *handle)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>font_slots_load</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gada066b8fbc1e5c66d9251183dddc6d33</anchor>
      <arglist>(const FontSlots *slots, uint32_t *resources, int id, uint32_t resource, FontSlotLoad load)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>let_go</name>
      <anchorfile>font__slots_8c.html</anchorfile>
      <anchor>aed7f12130741ae328292a038e272f9ff</anchor>
      <arglist>(const FontSlots *slots, int id, FontSlotUnload unload)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>font_slots_swap</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8675d6c21e94528034c37ff0d7a3f667</anchor>
      <arglist>(const FontSlots *slots, uint32_t *resources, int id, uint32_t resource, FontSlotLoad load, FontSlotUnload unload)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>font_slots_unload_all</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga46e2dae0d43b28c2a98befa1aa8cb299</anchor>
      <arglist>(const FontSlots *slots, FontSlotUnload unload)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>font_slots.h</name>
    <path>src/c/core/ui/</path>
    <filename>font__slots_8h.html</filename>
    <class kind="struct">FontSlots</class>
    <member kind="typedef">
      <type>void *(*)</type>
      <name>FontSlotLoad</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7c9edfdde131dda8d1f2cfcd8d5414c6</anchor>
      <arglist>(uint32_t resource)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>FontSlotUnload</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga82fc7dd46c44db9ab4043cc891631c8f</anchor>
      <arglist>(void *handle)</arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>FontSlotState</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gabd8aa4927cda7d0e7c6d41f16b59773c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>FONT_SLOT_UNOWNED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggabd8aa4927cda7d0e7c6d41f16b59773ca6ed032047afedb5d59c723e1eebe67d1</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>FONT_SLOT_OWNED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggabd8aa4927cda7d0e7c6d41f16b59773ca5864de48c2c19f5bd37e2f160930b2ef</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>FONT_SLOT_LOADED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggabd8aa4927cda7d0e7c6d41f16b59773cae0f587a65b22db60cbab2e14657bb54e</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>font_slots_put</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae543e3b227da62b3b310c4c08d6190da</anchor>
      <arglist>(const FontSlots *slots, int id, void *handle, bool owned)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>font_slots_load</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gada066b8fbc1e5c66d9251183dddc6d33</anchor>
      <arglist>(const FontSlots *slots, uint32_t *resources, int id, uint32_t resource, FontSlotLoad load)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>font_slots_swap</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8675d6c21e94528034c37ff0d7a3f667</anchor>
      <arglist>(const FontSlots *slots, uint32_t *resources, int id, uint32_t resource, FontSlotLoad load, FontSlotUnload unload)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>font_slots_unload_all</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga46e2dae0d43b28c2a98befa1aa8cb299</anchor>
      <arglist>(const FontSlots *slots, FontSlotUnload unload)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>icon_pack.c</name>
    <path>src/c/core/ui/</path>
    <filename>icon__pack_8c.html</filename>
    <includes id="icon__pack_8h" name="icon_pack.h" local="yes" import="no" module="no" objc="no">ui/icon_pack.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>icon_pack_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafdbbfc4c3d85edb1b1e21aed76b84176</anchor>
      <arglist>(const uint8_t *entry, uint32_t pack_size, PackedIcon *icon)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>icon_pack.h</name>
    <path>src/c/core/ui/</path>
    <filename>icon__pack_8h.html</filename>
    <class kind="struct">PackedIcon</class>
    <member kind="define">
      <type>#define</type>
      <name>ICON_PACK_HEAD</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6cb73db4b7877b199cc5ef81e826cc7e</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>ICON_PACK_ENTRY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga53ac73b3cbf5afba718974a67896752d</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>icon_pack_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafdbbfc4c3d85edb1b1e21aed76b84176</anchor>
      <arglist>(const uint8_t *entry, uint32_t pack_size, PackedIcon *icon)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>paint_area.c</name>
    <path>src/c/core/ui/</path>
    <filename>paint__area_8c.html</filename>
    <includes id="paint__area_8h" name="paint_area.h" local="yes" import="no" module="no" objc="no">ui/paint_area.h</includes>
    <member kind="function" static="yes">
      <type>static PaintArea</type>
      <name>shared</name>
      <anchorfile>paint__area_8c.html</anchorfile>
      <anchor>adeffdc527977cd3e04a7338e897de442</anchor>
      <arglist>(PaintArea first, PaintArea second)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>touches</name>
      <anchorfile>paint__area_8c.html</anchorfile>
      <anchor>ac10324abc64b2906ba8fb357f028a993</anchor>
      <arglist>(PaintArea area, const PaintArea *wipe, uint8_t count)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>paint_area_empty</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaab62b6d766c49b759c3fb4fcdb060817</anchor>
      <arglist>(PaintArea area)</arglist>
    </member>
    <member kind="function">
      <type>PaintArea</type>
      <name>paint_area_around</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf4537c839547f8d109dde62eb73771e9</anchor>
      <arglist>(PaintArea first, PaintArea second)</arglist>
    </member>
    <member kind="function">
      <type>PaintArea</type>
      <name>paint_area_spread</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4307fde6efed745639a74a86ccd35612</anchor>
      <arglist>(const PaintArea *frames, const PaintArea *changed, PaintArea *wipe, uint8_t count)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>paint_area.h</name>
    <path>src/c/core/ui/</path>
    <filename>paint__area_8h.html</filename>
    <class kind="struct">PaintArea</class>
    <member kind="function">
      <type>bool</type>
      <name>paint_area_empty</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaab62b6d766c49b759c3fb4fcdb060817</anchor>
      <arglist>(PaintArea area)</arglist>
    </member>
    <member kind="function">
      <type>PaintArea</type>
      <name>paint_area_around</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf4537c839547f8d109dde62eb73771e9</anchor>
      <arglist>(PaintArea first, PaintArea second)</arglist>
    </member>
    <member kind="function">
      <type>PaintArea</type>
      <name>paint_area_spread</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4307fde6efed745639a74a86ccd35612</anchor>
      <arglist>(const PaintArea *frames, const PaintArea *changed, PaintArea *wipe, uint8_t count)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>pixel_runs.c</name>
    <path>src/c/core/ui/</path>
    <filename>pixel__runs_8c.html</filename>
    <includes id="pixel__runs_8h" name="pixel_runs.h" local="yes" import="no" module="no" objc="no">ui/pixel_runs.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>RUN_MAX</name>
      <anchorfile>pixel__runs_8c.html</anchorfile>
      <anchor>a1c6f58bbfb20dbc5c76b0f9908c5c308</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>size_t</type>
      <name>pixel_runs_pack</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga28301f45dc9e265011be80692f58fcf0</anchor>
      <arglist>(const uint8_t *row, int width, uint8_t *out)</arglist>
    </member>
    <member kind="function">
      <type>const uint8_t *</type>
      <name>pixel_runs_unpack</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa83bd17996e755add72b64a40192b3fa</anchor>
      <arglist>(const uint8_t *runs, uint8_t *row, int width)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>pixel_runs.h</name>
    <path>src/c/core/ui/</path>
    <filename>pixel__runs_8h.html</filename>
    <member kind="function">
      <type>size_t</type>
      <name>pixel_runs_pack</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga28301f45dc9e265011be80692f58fcf0</anchor>
      <arglist>(const uint8_t *row, int width, uint8_t *out)</arglist>
    </member>
    <member kind="function">
      <type>const uint8_t *</type>
      <name>pixel_runs_unpack</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa83bd17996e755add72b64a40192b3fa</anchor>
      <arglist>(const uint8_t *runs, uint8_t *row, int width)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>ring_letter.c</name>
    <path>src/c/core/ui/</path>
    <filename>ring__letter_8c.html</filename>
    <includes id="ring__letter_8h" name="ring_letter.h" local="yes" import="no" module="no" objc="no">ui/ring_letter.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SAMPLES</name>
      <anchorfile>ring__letter_8c.html</anchorfile>
      <anchor>ad0c329adebc27917fc0a4f51079acf6a</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SAMPLE_STEP</name>
      <anchorfile>ring__letter_8c.html</anchorfile>
      <anchor>ab0ad7e747377ae1ac9490e5300c324ea</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SAMPLE_SHIFT</name>
      <anchorfile>ring__letter_8c.html</anchorfile>
      <anchor>a40d460f72a15e25e6d1c05707662ca3d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>CROSSINGS_MAX</name>
      <anchorfile>ring__letter_8c.html</anchorfile>
      <anchor>a5c293c56b15eb9a2cb0b82f595ac7140</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>ring_letter_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab22817af725be7ae9636f21c1e023bd2</anchor>
      <arglist>(const uint8_t *block, size_t length, RingLetter *out)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_letter_place</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad52ddfc610e1774737affd9fdcd1eac8</anchor>
      <arglist>(const RingLetter *letter, RingSpot spot, RingPoint *placed)</arglist>
    </member>
    <member kind="function">
      <type>size_t</type>
      <name>ring_cover_stride</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga37f6917c1505144bb0c81e215f98479f</anchor>
      <arglist>(int width)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>ring_cover_at</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad24c53ddc4ec71440862bb9a2f250792</anchor>
      <arglist>(const RingCover *picture, int column, int row)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>find_crossings</name>
      <anchorfile>ring__letter_8c.html</anchorfile>
      <anchor>a258c4338124e75641192ffe397e4cae2</anchor>
      <arglist>(const RingLetter *letter, const RingPoint *placed, int y, int16_t crossings[CROSSINGS_MAX])</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>count_row</name>
      <anchorfile>ring__letter_8c.html</anchorfile>
      <anchor>a2cbc76da34b3bc49a6001f12238ecb78</anchor>
      <arglist>(const RingCover *picture, const RingLetter *letter, const RingPoint *placed, int row, uint8_t *hits)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_letter_cover</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad7789687639eb7721352ba1222daf84d</anchor>
      <arglist>(RingCover *picture, const RingLetter *letter, const RingPoint *placed, bool bold, uint8_t *hits)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>ring_letter.h</name>
    <path>src/c/core/ui/</path>
    <filename>ring__letter_8h.html</filename>
    <class kind="struct">RingPoint</class>
    <class kind="struct">RingSpot</class>
    <class kind="struct">RingLetter</class>
    <class kind="struct">RingCover</class>
    <member kind="define">
      <type>#define</type>
      <name>RING_SUB</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga73c90f11f8b44800ae44bbc99b1059e6</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_SUB_SHIFT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaddffd2b5bd8001f1b9ff7b39db9a8d6c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_TURN_ONE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga16ade2f0f280ff2afc2380d95bcee7c7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_LETTER_FIRST</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab06a9f8ac4a6f8dfa2ac6b66533d7a83</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_LETTER_LAST</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga974fa6e516365da054b0b0565bac86b6</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_LETTER_UNITS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3acf6bd5393aa21d477b2fb9afbe39c3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_LETTER_ORIGIN_X</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa55ad9080b6601e4465fc85065a97f93</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_LETTER_ORIGIN_Y</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad43d20d8ec481be92e6ff8e17df4df17</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>ring_letter_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab22817af725be7ae9636f21c1e023bd2</anchor>
      <arglist>(const uint8_t *block, size_t length, RingLetter *out)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_letter_place</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad52ddfc610e1774737affd9fdcd1eac8</anchor>
      <arglist>(const RingLetter *letter, RingSpot spot, RingPoint *placed)</arglist>
    </member>
    <member kind="function">
      <type>size_t</type>
      <name>ring_cover_stride</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga37f6917c1505144bb0c81e215f98479f</anchor>
      <arglist>(int width)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>ring_cover_at</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad24c53ddc4ec71440862bb9a2f250792</anchor>
      <arglist>(const RingCover *picture, int column, int row)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_letter_cover</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad7789687639eb7721352ba1222daf84d</anchor>
      <arglist>(RingCover *picture, const RingLetter *letter, const RingPoint *placed, bool bold, uint8_t *hits)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>distance.c</name>
    <path>src/c/core/units/</path>
    <filename>distance_8c.html</filename>
    <includes id="distance_8h" name="distance.h" local="yes" import="no" module="no" objc="no">units/distance.h</includes>
    <member kind="function">
      <type>const char *</type>
      <name>distance_unit</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadad9778fe90b71058c77ee83f2f26e2e</anchor>
      <arglist>(bool miles)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>distance_format_value</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga93901c7cecf40133c250e13cf5cdb4bd</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>distance_format</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadf1a4e77db17b89d4d0e81dc25c9bcf2</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>distance.h</name>
    <path>src/c/core/units/</path>
    <filename>distance_8h.html</filename>
    <member kind="function">
      <type>const char *</type>
      <name>distance_unit</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadad9778fe90b71058c77ee83f2f26e2e</anchor>
      <arglist>(bool miles)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>distance_format_value</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga93901c7cecf40133c250e13cf5cdb4bd</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>distance_format</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadf1a4e77db17b89d4d0e81dc25c9bcf2</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wind.c</name>
    <path>src/c/core/units/</path>
    <filename>wind_8c.html</filename>
    <includes id="wind_8h" name="wind.h" local="yes" import="no" module="no" objc="no">units/wind.h</includes>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>scale_rounded</name>
      <anchorfile>wind_8c.html</anchorfile>
      <anchor>af752909064f37a4631da7c2c904b0de0</anchor>
      <arglist>(int kmh, int per_thousand)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>wind_from_kmh</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga56c983dede8e0be266f38d389a62c371</anchor>
      <arglist>(int kmh, WindUnit unit)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>wind_unit_label</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafd0dc1755ed3d4dd661c56e5c498e84d</anchor>
      <arglist>(WindUnit unit)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wind_format</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga723b35e95ff38cbb95a41fdda886eef4</anchor>
      <arglist>(char *out, size_t n, int kmh, WindUnit unit, bool tight)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wind.h</name>
    <path>src/c/core/units/</path>
    <filename>wind_8h.html</filename>
    <member kind="enumeration">
      <type></type>
      <name>WindUnit</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga81835140b8dd390d395cd5fcf7dee1b1</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WIND_UNIT_KMH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga81835140b8dd390d395cd5fcf7dee1b1aa05ca61b7909a966d95caac6d27dc51c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WIND_UNIT_MPH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga81835140b8dd390d395cd5fcf7dee1b1a3d492848e908a0c4425a669ee67ee63b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WIND_UNIT_KTS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga81835140b8dd390d395cd5fcf7dee1b1a60a6d323d0f94b93a78fc02d92b6545d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WIND_UNIT_MS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga81835140b8dd390d395cd5fcf7dee1b1ae2b15fe48410daeee405fc533127c566</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WIND_UNIT_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga81835140b8dd390d395cd5fcf7dee1b1a93a87520ef04d333e59aced98692a2ea</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>wind_from_kmh</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga56c983dede8e0be266f38d389a62c371</anchor>
      <arglist>(int kmh, WindUnit unit)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>wind_unit_label</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafd0dc1755ed3d4dd661c56e5c498e84d</anchor>
      <arglist>(WindUnit unit)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wind_format</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga723b35e95ff38cbb95a41fdda886eef4</anchor>
      <arglist>(char *out, size_t n, int kmh, WindUnit unit, bool tight)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>forecast_age.c</name>
    <path>src/c/core/weather/</path>
    <filename>forecast__age_8c.html</filename>
    <includes id="forecast__age_8h" name="forecast_age.h" local="yes" import="no" module="no" objc="no">weather/forecast_age.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SECONDS_PER_STRIP_HOUR</name>
      <anchorfile>forecast__age_8c.html</anchorfile>
      <anchor>a8a1220c950f394ac58e88c710867cee6</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>forecast_hours_past</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga39e6efbba632aacf61875379354b1c38</anchor>
      <arglist>(int32_t seconds_into_strip, uint8_t step_hours, uint8_t count)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>forecast_days_past</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2f750b53c34d89db9ce79a2a252ebf02</anchor>
      <arglist>(int days_since_first, uint8_t count)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>forecast_age.h</name>
    <path>src/c/core/weather/</path>
    <filename>forecast__age_8h.html</filename>
    <member kind="function">
      <type>uint8_t</type>
      <name>forecast_hours_past</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga39e6efbba632aacf61875379354b1c38</anchor>
      <arglist>(int32_t seconds_into_strip, uint8_t step_hours, uint8_t count)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>forecast_days_past</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2f750b53c34d89db9ce79a2a252ebf02</anchor>
      <arglist>(int days_since_first, uint8_t count)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>uv_band.c</name>
    <path>src/c/core/weather/</path>
    <filename>uv__band_8c.html</filename>
    <includes id="uv__band_8h" name="uv_band.h" local="yes" import="no" module="no" objc="no">weather/uv_band.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>UV_BAND_COUNT</name>
      <anchorfile>uv__band_8c.html</anchorfile>
      <anchor>ac3a06e125ff838b49a15a3bbc608a90d</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>UvBand</type>
      <name>uv_band</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad6f91a09bcfc296da7c32fe552d9999b</anchor>
      <arglist>(int uv)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>uv_band_short_name</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga794ee07e02945524a05f36a787b60717</anchor>
      <arglist>(UvBand band)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>uv_band.h</name>
    <path>src/c/core/weather/</path>
    <filename>uv__band_8h.html</filename>
    <member kind="enumeration">
      <type></type>
      <name>UvBand</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5ca55b9e69235c86280b6f126493cf8a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_NONE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aad74569e2ebfe131e5a25d81ba63a5910</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_LOW</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aa135ff7d88afa2c549ca23f517af21dc2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_MODERATE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aaa221336e627a94321ccc46da7da5a739</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_HIGH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aa31059fa1666a62bfd849ed84082bb9b1</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_VERY_HIGH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aa0f2765a9b60dbfca65ca374e6adaa239</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_EXTREME</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aada94409ee138b768a63162746bce87df</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>UvBand</type>
      <name>uv_band</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad6f91a09bcfc296da7c32fe552d9999b</anchor>
      <arglist>(int uv)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>uv_band_short_name</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga794ee07e02945524a05f36a787b60717</anchor>
      <arglist>(UvBand band)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>weather_reading.c</name>
    <path>src/c/core/weather/</path>
    <filename>weather__reading_8c.html</filename>
    <includes id="weather__reading_8h" name="weather_reading.h" local="yes" import="no" module="no" objc="no">weather/weather_reading.h</includes>
    <includes id="scale_8h" name="scale.h" local="yes" import="no" module="no" objc="no">math/scale.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SECONDS_PER_READING_HOUR</name>
      <anchorfile>weather__reading_8c.html</anchorfile>
      <anchor>a267f1d53840a807dc520f94916fc4a48</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SECONDS_PER_READING_DAY</name>
      <anchorfile>weather__reading_8c.html</anchorfile>
      <anchor>a2ccfb51424caf466f42400933fc530ae</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>MINUTES_PER_READING_DAY</name>
      <anchorfile>weather__reading_8c.html</anchorfile>
      <anchor>a69b123c097f7af6d5901cefdaa36c6b9</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>TEMP_LOWEST</name>
      <anchorfile>weather__reading_8c.html</anchorfile>
      <anchor>aa7091b4d7d5f6ea887e278b9974335cc</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>TEMP_HIGHEST</name>
      <anchorfile>weather__reading_8c.html</anchorfile>
      <anchor>a75ef5ef2173a3350a52f59697c9335fb</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>or_none</name>
      <anchorfile>weather__reading_8c.html</anchorfile>
      <anchor>aefa5e1e7ffa9129d5821b0d9f1fd1528</anchor>
      <arglist>(int value, int none)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>temp_or_none</name>
      <anchorfile>weather__reading_8c.html</anchorfile>
      <anchor>af4636375c66617c9a9bf6b7e28eed0f2</anchor>
      <arglist>(int value)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int16_t</type>
      <name>day_minute_or_none</name>
      <anchorfile>weather__reading_8c.html</anchorfile>
      <anchor>a1c25fcbdfd7f19ec1bea9883c94008a0</anchor>
      <arglist>(int value)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>weather_reading_apply</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2b36f0d71ccc983475ea5fa5e919e585</anchor>
      <arglist>(WeatherState *state, const WeatherMessage *msg, const WeatherClock *clock)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>div_nearest</name>
      <anchorfile>weather__reading_8c.html</anchorfile>
      <anchor>a9a52c6548cc6d6a82999ec4c65bef6ad</anchor>
      <arglist>(int numerator, int denominator)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_reading_convert_temp</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga92142e4b7daf9d7aa1a88b8aa76b3740</anchor>
      <arglist>(int value, bool to_fahrenheit)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_reading_convert</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6fcabd81132c73ba225beaf6f035fe5c</anchor>
      <arglist>(WeatherState *state, bool to_fahrenheit)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>weather_reading.h</name>
    <path>src/c/core/weather/</path>
    <filename>weather__reading_8h.html</filename>
    <includes id="weather__wire_8h" name="weather_wire.h" local="yes" import="no" module="no" objc="no">wire/weather_wire.h</includes>
    <class kind="struct">WeatherMessage</class>
    <class kind="struct">WeatherState</class>
    <class kind="struct">WeatherClock</class>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_GROUP_CURRENT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gace94f04d01ec6679143f9937fc0d7d35</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_GROUP_EXTRA</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad2a50305c20a2dc3acf340c9837a065b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_GROUP_FORECAST</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7eef9602c89fd58adb11e058618d1dd7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_GROUP_AIR</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga49eb8281314392449d74706359777576</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>weather_reading_apply</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2b36f0d71ccc983475ea5fa5e919e585</anchor>
      <arglist>(WeatherState *state, const WeatherMessage *msg, const WeatherClock *clock)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_reading_convert_temp</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga92142e4b7daf9d7aa1a88b8aa76b3740</anchor>
      <arglist>(int value, bool to_fahrenheit)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_reading_convert</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6fcabd81132c73ba225beaf6f035fe5c</anchor>
      <arglist>(WeatherState *state, bool to_fahrenheit)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>weather_text.c</name>
    <path>src/c/core/weather/</path>
    <filename>weather__text_8c.html</filename>
    <includes id="weather__text_8h" name="weather_text.h" local="yes" import="no" module="no" objc="no">weather/weather_text.h</includes>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <member kind="function">
      <type>void</type>
      <name>weather_temp_text</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga84cd5f0860c26c6921600c1f5dd21c04</anchor>
      <arglist>(char *out, size_t n, int temp, char unit)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_high_low_text</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga24b9236e9e8351e34ad56de28906bc29</anchor>
      <arglist>(char *out, size_t n, int high, int low)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>weather_text.h</name>
    <path>src/c/core/weather/</path>
    <filename>weather__text_8h.html</filename>
    <member kind="function">
      <type>void</type>
      <name>weather_temp_text</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga84cd5f0860c26c6921600c1f5dd21c04</anchor>
      <arglist>(char *out, size_t n, int temp, char unit)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_high_low_text</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga24b9236e9e8351e34ad56de28906bc29</anchor>
      <arglist>(char *out, size_t n, int high, int low)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wind_dir.c</name>
    <path>src/c/core/weather/</path>
    <filename>wind__dir_8c.html</filename>
    <includes id="wind__dir_8h" name="wind_dir.h" local="yes" import="no" module="no" objc="no">weather/wind_dir.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>POINT_COUNT</name>
      <anchorfile>wind__dir_8c.html</anchorfile>
      <anchor>ae4c22bd55836cfbafd815744656a35d6</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>same_point</name>
      <anchorfile>wind__dir_8c.html</anchorfile>
      <anchor>a10421277807b6879b1c7961677902237</anchor>
      <arglist>(const char *point, const char *dir)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>sin_milli</name>
      <anchorfile>wind__dir_8c.html</anchorfile>
      <anchor>aa7482b792506f560fb3194367a85ac91</anchor>
      <arglist>(int degrees)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>wind_bearing</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf6fadf25dfa1b520911598ccade94119</anchor>
      <arglist>(const char *dir)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>wind_lean</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga357ae2f2cfb0a32380b717e9a8ac6ce8</anchor>
      <arglist>(int bearing)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wind_dir.h</name>
    <path>src/c/core/weather/</path>
    <filename>wind__dir_8h.html</filename>
    <member kind="function">
      <type>int</type>
      <name>wind_bearing</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf6fadf25dfa1b520911598ccade94119</anchor>
      <arglist>(const char *dir)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>wind_lean</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga357ae2f2cfb0a32380b717e9a8ac6ce8</anchor>
      <arglist>(int bearing)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wx_cond.c</name>
    <path>src/c/core/weather/</path>
    <filename>wx__cond_8c.html</filename>
    <includes id="wx__cond_8h" name="wx_cond.h" local="yes" import="no" module="no" objc="no">weather/wx_cond.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>TOKEN_ROW</name>
      <anchorfile>wx__cond_8c.html</anchorfile>
      <anchor>a38e8519bb5d4dd403429252c1993223b</anchor>
      <arglist>(name)</arglist>
    </member>
    <member kind="function">
      <type>WxCond</type>
      <name>wx_cond_parse</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga05e157aa912339869db64fa7a0f4af98</anchor>
      <arglist>(const char *token, bool *night)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const char</type>
      <name>s_tokens</name>
      <anchorfile>wx__cond_8c.html</anchorfile>
      <anchor>a6bddb651b56fc10b448c2f9dcbf8f40d</anchor>
      <arglist>[WX_COND_COUNT][WX_COND_TOKEN_LEN]</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wx_cond.g.h</name>
    <path>src/c/core/weather/</path>
    <filename>wx__cond_8g_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>WX_COND_EACH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga710ccc7ecaa09946b618d027925b0c2a</anchor>
      <arglist>(X)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WX_COND_TOKEN_LEN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf4575f238d81aa1bf9b2c36693401cb0</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WX_COND_NIGHT_ENDING</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab9a04b425ab74065b8c3c6b849594c40</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WX_COND_NIGHT_LEN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae204af4aba228d010c1299270dc0a7d7</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>WxCond</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9421de4c15783a83fa65e156b89c355f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_CLEAR</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fab715353cef1077a4f81bf3022d7ff1b9</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_PCLDY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fac70ab838717568275ae531dd04313b0f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_CLDY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fad8df7a26e7019b059a665529b925a1a8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_FOGGY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa449e280c8168731280d7cd25cf8d2ee0</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_DRZL</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa497b0ea7e083043fa33361b05c2a933f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_FZDZ</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa2bd9ef49b035063b5d4c5d1f90c654b6</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_RAIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa37a4645d62ffb97e6e5f5911281319d5</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_FZRN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa7457a58717005e93765d76a649d80428</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_SNOW</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa87f5b81c4f0572ae827f093f3e055b90</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_SHWR</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa4019d928980d25431663c7dba6ec1266</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_SNSH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa1d9077d97bc0b0e07fdbd1169aede0b7</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_STRM</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa9313c6631d59f675046fc9da15aff092</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa9d358fbc807306dd0ef5ad8a31fea111</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_UNKNOWN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fabc721de38ea50fb8b77d72c75fac52ec</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wx_cond.h</name>
    <path>src/c/core/weather/</path>
    <filename>wx__cond_8h.html</filename>
    <includes id="wx__cond_8g_8h" name="wx_cond.g.h" local="yes" import="no" module="no" objc="no">weather/wx_cond.g.h</includes>
    <member kind="function">
      <type>WxCond</type>
      <name>wx_cond_parse</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga05e157aa912339869db64fa7a0f4af98</anchor>
      <arglist>(const char *token, bool *night)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wx_label.c</name>
    <path>src/c/core/weather/</path>
    <filename>wx__label_8c.html</filename>
    <includes id="wx__label_8h" name="wx_label.h" local="yes" import="no" module="no" objc="no">weather/wx_label.h</includes>
    <includes id="wx__cond_8g_8h" name="wx_cond.g.h" local="yes" import="no" module="no" objc="no">weather/wx_cond.g.h</includes>
    <member kind="function">
      <type>void</type>
      <name>wx_label_short</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga174ee20c1de042aac051cdc44dc9847a</anchor>
      <arglist>(char *out, size_t n, const char *condition)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wx_label.h</name>
    <path>src/c/core/weather/</path>
    <filename>wx__label_8h.html</filename>
    <member kind="function">
      <type>void</type>
      <name>wx_label_short</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga174ee20c1de042aac051cdc44dc9847a</anchor>
      <arglist>(char *out, size_t n, const char *condition)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>calendar_wire.c</name>
    <path>src/c/core/wire/</path>
    <filename>calendar__wire_8c.html</filename>
    <includes id="calendar__wire_8h" name="calendar_wire.h" local="yes" import="no" module="no" objc="no">wire/calendar_wire.h</includes>
    <includes id="bytes__le_8h" name="bytes_le.h" local="yes" import="no" module="no" objc="no">io/bytes_le.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>calendar_wire_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafd03d47d8eb87604abcd082423036833</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, CalendarStrip *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>calendar_wire.h</name>
    <path>src/c/core/wire/</path>
    <filename>calendar__wire_8h.html</filename>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <class kind="struct">CalendarEvent</class>
    <class kind="struct">CalendarStrip</class>
    <member kind="function">
      <type>bool</type>
      <name>calendar_wire_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafd03d47d8eb87604abcd082423036833</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, CalendarStrip *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>coords.c</name>
    <path>src/c/core/wire/</path>
    <filename>coords_8c.html</filename>
    <includes id="coords_8h" name="coords.h" local="yes" import="no" module="no" objc="no">wire/coords.h</includes>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>has_digit</name>
      <anchorfile>coords_8c.html</anchorfile>
      <anchor>ac1e67c56d6798c13c193444920f5b4dd</anchor>
      <arglist>(const char *s)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>coords_look_real</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga11b6bfbd1863803faf31b81bdea9ef1f</anchor>
      <arglist>(const char *lat, const char *lon)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>coords.h</name>
    <path>src/c/core/wire/</path>
    <filename>coords_8h.html</filename>
    <member kind="function">
      <type>bool</type>
      <name>coords_look_real</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga11b6bfbd1863803faf31b81bdea9ef1f</anchor>
      <arglist>(const char *lat, const char *lon)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>music_art.c</name>
    <path>src/c/core/wire/</path>
    <filename>music__art_8c.html</filename>
    <includes id="music__art_8h" name="music_art.h" local="yes" import="no" module="no" objc="no">wire/music_art.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>music_art_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae8a9666ccb603e39635bae61e6cd080c</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, MusicArt *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>music_art.h</name>
    <path>src/c/core/wire/</path>
    <filename>music__art_8h.html</filename>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <includes id="wire__bitmap_8h" name="wire_bitmap.h" local="yes" import="no" module="no" objc="no">wire/wire_bitmap.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>MUSIC_ART_HEADER</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4fb48501601d13737b2a9af40864f780</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>WireBitmap</type>
      <name>MusicArt</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaed43d003324def1dd6a93c83bb5f3e26</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_art_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae8a9666ccb603e39635bae61e6cd080c</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, MusicArt *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>music_track.c</name>
    <path>src/c/core/wire/</path>
    <filename>music__track_8c.html</filename>
    <includes id="music__track_8h" name="music_track.h" local="yes" import="no" module="no" objc="no">wire/music_track.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>music_track_set</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacfcf657cc8e3fec58597ccf478164315</anchor>
      <arglist>(MusicTrack *track, const char *title, const char *artist, bool playing)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_track_has</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga742467746b72e45dfda1d5862875bf76</anchor>
      <arglist>(const MusicTrack *track)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>music_track.h</name>
    <path>src/c/core/wire/</path>
    <filename>music__track_8h.html</filename>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <class kind="struct">MusicTrack</class>
    <member kind="function">
      <type>bool</type>
      <name>music_track_set</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacfcf657cc8e3fec58597ccf478164315</anchor>
      <arglist>(MusicTrack *track, const char *title, const char *artist, bool playing)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_track_has</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga742467746b72e45dfda1d5862875bf76</anchor>
      <arglist>(const MusicTrack *track)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>phone_level.h</name>
    <path>src/c/core/wire/</path>
    <filename>phone__level_8h.html</filename>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>phone_level_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga77ee9672eb59f523d0871ebda12fd0a3</anchor>
      <arglist>(int32_t sent)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readings_panels.c</name>
    <path>src/c/core/wire/</path>
    <filename>readings__panels_8c.html</filename>
    <includes id="readings__panels_8h" name="readings_panels.h" local="yes" import="no" module="no" objc="no">wire/readings_panels.h</includes>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>hex_digit</name>
      <anchorfile>readings__panels_8c.html</anchorfile>
      <anchor>a1d49b906867cb4ffd16d0345b4ab8d10</anchor>
      <arglist>(char c)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>colour_digit</name>
      <anchorfile>readings__panels_8c.html</anchorfile>
      <anchor>a364dbcbaa2bb7cdccb44a17fc6ea3f90</anchor>
      <arglist>(char c)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>read_panel</name>
      <anchorfile>readings__panels_8c.html</anchorfile>
      <anchor>ab9175e020fc1d0b64d351df28e0c5210</anchor>
      <arglist>(const char *record, ReadingsPanelPlace *out)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_panels_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga168ca6938eac5062c57e3ade1e869fde</anchor>
      <arglist>(const char *text, ReadingsPanels *out)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>readings_panel_shown</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacd7dce68e8449f8bd5b4b06ea430d177</anchor>
      <arglist>(const ReadingsPanelPlace *panel, int room)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>readings_reason</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad37b98a5818d9796e971cd5ed50a68b3</anchor>
      <arglist>(uint8_t kind, bool complication)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_note_split</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga49906dcdec32891d8107de5b5d818db7</anchor>
      <arglist>(const char *note, char of_line[READINGS_NOTE_LEN], char word[READINGS_NOTE_LEN])</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_panel_slots_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6aeb0fad1447aa58629b8b5caa124558</anchor>
      <arglist>(ReadingsPanelSlots *slots, const ReadingsPanelPlace *panel, int room, bool icon)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>readings_panel_slots_iconless</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae0716a257700d58bfe60caf472d2550f</anchor>
      <arglist>(const ReadingsPanelSlots *slots)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readings_panels.h</name>
    <path>src/c/core/wire/</path>
    <filename>readings__panels_8h.html</filename>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <class kind="struct">ReadingsPanelPlace</class>
    <class kind="struct">ReadingsPanels</class>
    <class kind="struct">ReadingsPanelSlots</class>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_PANEL_FIELDS_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga53783ff3213af28817cb9f97ec5859e2</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_PANEL_RECORD</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga897cc90742145ca180c7b555a306762a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>ReadingsPanelColour</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaffb9f17c1276477dc794dfdee6632f40</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOUR_ACCENT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a77abf6903565ca45bb95c959f3f4b641</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOUR_VALUE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a029eff74ec9c56e7d72ba2bf205b537d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOUR_ICON</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a2ac43c3124d9338317d8972cf290322a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOUR_SUBTITLE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a5db004a4825fd0db2c81c4d05a29ada7</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOUR_BACKGROUND</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a275bbced9d7159ffcf60d14c6594fe3b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOURS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a8a11ed9b77d62754eeb0d822ac221966</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>ReadingsPanelStyle</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga84316354ddad03217cba14673018123f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_STYLE_BIG</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga84316354ddad03217cba14673018123fab8bb0f7182557d2a901a7c96bccc7d6a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_STYLE_ROWS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga84316354ddad03217cba14673018123fadf0e6f446599fd2cf8f0ac3599a60c18</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>ReadingsPanelHeader</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga109274c39a1e47580b6cba350dbfeca4</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_HEADER_NAME</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga109274c39a1e47580b6cba350dbfeca4a4c19f96eac8857b0115382a3366da609</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_HEADER_FIELD</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga109274c39a1e47580b6cba350dbfeca4a99528c1b675d092a00ea238d5d15969b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_HEADER_OWN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga109274c39a1e47580b6cba350dbfeca4adcbbe773ce131e409c3fc6d1b1bc923c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_HEADER_OFF</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga109274c39a1e47580b6cba350dbfeca4a820e91f6bbeb3a49c2a148fe640e201c</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_panels_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga168ca6938eac5062c57e3ade1e869fde</anchor>
      <arglist>(const char *text, ReadingsPanels *out)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>readings_panel_shown</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacd7dce68e8449f8bd5b4b06ea430d177</anchor>
      <arglist>(const ReadingsPanelPlace *panel, int room)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>readings_reason</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad37b98a5818d9796e971cd5ed50a68b3</anchor>
      <arglist>(uint8_t kind, bool complication)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_note_split</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga49906dcdec32891d8107de5b5d818db7</anchor>
      <arglist>(const char *note, char of_line[READINGS_NOTE_LEN], char word[READINGS_NOTE_LEN])</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_panel_slots_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6aeb0fad1447aa58629b8b5caa124558</anchor>
      <arglist>(ReadingsPanelSlots *slots, const ReadingsPanelPlace *panel, int room, bool icon)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>readings_panel_slots_iconless</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae0716a257700d58bfe60caf472d2550f</anchor>
      <arglist>(const ReadingsPanelSlots *slots)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readings_wire.c</name>
    <path>src/c/core/wire/</path>
    <filename>readings__wire_8c.html</filename>
    <includes id="readings__wire_8h" name="readings_wire.h" local="yes" import="no" module="no" objc="no">wire/readings_wire.h</includes>
    <includes id="bytes__le_8h" name="bytes_le.h" local="yes" import="no" module="no" objc="no">io/bytes_le.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SLOT_FIXED</name>
      <anchorfile>readings__wire_8c.html</anchorfile>
      <anchor>a474b9d8aadd0e993cb3e57a2b85640cd</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>ICON_HEADER</name>
      <anchorfile>readings__wire_8c.html</anchorfile>
      <anchor>ab3cb98408b841082f215d869848e92a3</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>read_text</name>
      <anchorfile>readings__wire_8c.html</anchorfile>
      <anchor>abff5570dc8f40792713b3d16e42c461d</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, uint16_t *offset, char *dst, uint8_t dst_size)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>read_slot</name>
      <anchorfile>readings__wire_8c.html</anchorfile>
      <anchor>afdea903a803b42da5c97bb58ac55dd2e</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, uint16_t *offset, ReadingSlot *slot, char *note)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>readings_wire_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga89f399afb228db4b4321ccdc70e084ee</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, ReadingSlot *slots, uint8_t cap, uint8_t *count, char(*notes)[READINGS_NOTE_LEN])</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>ask_side</name>
      <anchorfile>readings__wire_8c.html</anchorfile>
      <anchor>a5728a454b6f35eb5f282fa34da05aa5b</anchor>
      <arglist>(int side)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>readings_wire_ask</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga14e5f1b3af7716b2ad01c64d9bcd199e</anchor>
      <arglist>(uint16_t mask, int icon_w, int icon_h, bool fresh)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>readings_icon_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5b5f8086825616f154c40df4d49eb79c</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, ReadingIcon *out)</arglist>
    </member>
    <member kind="function">
      <type>ReadingShows</type>
      <name>readings_slot_shows</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0834e2b268c3e18f403506b7e54a55cd</anchor>
      <arglist>(const ReadingSlot *slot, bool *with_unit)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readings_wire.h</name>
    <path>src/c/core/wire/</path>
    <filename>readings__wire_8h.html</filename>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <includes id="wire__bitmap_8h" name="wire_bitmap.h" local="yes" import="no" module="no" objc="no">wire/wire_bitmap.h</includes>
    <class kind="struct">ReadingSlot</class>
    <class kind="struct">ReadingIcon</class>
    <member kind="enumeration">
      <type></type>
      <name>ReadingShows</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga125d3a9eccde42eee98fdf81c58ef928</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READING_SHOWS_DASH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga125d3a9eccde42eee98fdf81c58ef928a95357ec80eccd222e0d1852e552c4ba2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READING_SHOWS_VALUE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga125d3a9eccde42eee98fdf81c58ef928aacd91530928288554fc133abb7b09eda</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READING_SHOWS_MOMENT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga125d3a9eccde42eee98fdf81c58ef928a5c464b5c14a9d44870b93d2b01cb40ba</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>readings_wire_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga89f399afb228db4b4321ccdc70e084ee</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, ReadingSlot *slots, uint8_t cap, uint8_t *count, char(*notes)[READINGS_NOTE_LEN])</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>readings_icon_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5b5f8086825616f154c40df4d49eb79c</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, ReadingIcon *out)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>readings_wire_ask</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga14e5f1b3af7716b2ad01c64d9bcd199e</anchor>
      <arglist>(uint16_t mask, int icon_w, int icon_h, bool fresh)</arglist>
    </member>
    <member kind="function">
      <type>ReadingShows</type>
      <name>readings_slot_shows</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0834e2b268c3e18f403506b7e54a55cd</anchor>
      <arglist>(const ReadingSlot *slot, bool *with_unit)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>stock_wire.c</name>
    <path>src/c/core/wire/</path>
    <filename>stock__wire_8c.html</filename>
    <includes id="stock__wire_8h" name="stock_wire.h" local="yes" import="no" module="no" objc="no">wire/stock_wire.h</includes>
    <includes id="bytes__le_8h" name="bytes_le.h" local="yes" import="no" module="no" objc="no">io/bytes_le.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>STOCK_WIRE_CENTS</name>
      <anchorfile>stock__wire_8c.html</anchorfile>
      <anchor>a1f78972febe35b5ea15448ff76627ca9</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>stock_wire_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae1861f0f7c4dd773b2bf996c4755902f</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, bool has_places, StockStrip *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>stock_wire.h</name>
    <path>src/c/core/wire/</path>
    <filename>stock__wire_8h.html</filename>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <class kind="struct">StockSlot</class>
    <class kind="struct">StockStrip</class>
    <member kind="function">
      <type>bool</type>
      <name>stock_wire_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae1861f0f7c4dd773b2bf996c4755902f</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, bool has_places, StockStrip *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>weather_wire.c</name>
    <path>src/c/core/wire/</path>
    <filename>weather__wire_8c.html</filename>
    <includes id="weather__wire_8h" name="weather_wire.h" local="yes" import="no" module="no" objc="no">wire/weather_wire.h</includes>
    <includes id="bytes__le_8h" name="bytes_le.h" local="yes" import="no" module="no" objc="no">io/bytes_le.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>weather_hourly_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa8a79a3914a591d37a2080d4a9c2dd86</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, WeatherHourly *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>weather_daily_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac4fcf3a860dea22cf18924b3c4783405</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, WeatherDaily *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>weather_wire.h</name>
    <path>src/c/core/wire/</path>
    <filename>weather__wire_8h.html</filename>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <class kind="struct">WeatherHourCol</class>
    <class kind="struct">WeatherDayCol</class>
    <class kind="struct">WeatherHourly</class>
    <class kind="struct">WeatherDaily</class>
    <member kind="function">
      <type>bool</type>
      <name>weather_hourly_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa8a79a3914a591d37a2080d4a9c2dd86</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, WeatherHourly *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>weather_daily_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac4fcf3a860dea22cf18924b3c4783405</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, WeatherDaily *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wire_bitmap.c</name>
    <path>src/c/core/wire/</path>
    <filename>wire__bitmap_8c.html</filename>
    <includes id="wire__bitmap_8h" name="wire_bitmap.h" local="yes" import="no" module="no" objc="no">wire/wire_bitmap.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>wire_bitmap_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5ce9663a213d9001cfdfc7d3e8451e2a</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, uint8_t side_max, uint8_t colours_max, WireBitmap *out)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wire_bitmap_copy_rows</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga79d184da18f4032106b6d8720d14a7a6</anchor>
      <arglist>(const WireBitmap *bitmap, uint8_t *dst, uint16_t dst_row_bytes)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wire_bitmap.h</name>
    <path>src/c/core/wire/</path>
    <filename>wire__bitmap_8h.html</filename>
    <class kind="struct">WireBitmap</class>
    <member kind="define">
      <type>#define</type>
      <name>WIRE_BITMAP_HEADER</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9bdd337c7019b633d602df96e98e01e0</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WIRE_BITMAP_PALETTE_SIZE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac9eb8c2da6ccb08d28f4fed55abdb4cd</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>wire_bitmap_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5ce9663a213d9001cfdfc7d3e8451e2a</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, uint8_t side_max, uint8_t colours_max, WireBitmap *out)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wire_bitmap_copy_rows</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga79d184da18f4032106b6d8720d14a7a6</anchor>
      <arglist>(const WireBitmap *bitmap, uint8_t *dst, uint16_t dst_row_bytes)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wire_caps.g.h</name>
    <path>src/c/core/wire/</path>
    <filename>wire__caps_8g_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>STOCK_SLOTS_MAX</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>acbdbc38584ba08e982342b3f916cdb6b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STOCK_SYMBOL_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a12ebf366686d792fba83b752e39cb3f9</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STOCK_PLACES_MAX</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>ab96fe3449d5cf8dbe6c2711fcb2f2375</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>CALENDAR_SLOTS_MAX</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>afe3312551e2f2441936844dd431c42b8</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>CAL_TITLE_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>aa8d4ff63a367c308464fcb26b8cadd02</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>CAL_LOC_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a2fce7543ff5feb8ce5149d89adbd38d8</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>MUSIC_TEXT_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a0445da8de1c72fc7e895abc5ce5cfb00</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>MUSIC_ART_SIDE_MAX</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>ae5d1eda6f2e27af238bd652e49130de7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>MUSIC_ART_COLOURS_MAX</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a129140ea732c92dc4f1fb958c0bd6487</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_SLOTS_MAX</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>ad6753d14f058ba0fa58c068676f7e9d3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_COMPLICATIONS</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a4f48ff971181c87f421c10a5815cbc0f</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_PANELS_MAX</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>ab34f3087223ddb6d04a01a1e2ea6a1bb</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_PANELS_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a4c709727a8dc00a429f3ed7ab6b62570</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_KEPT_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a2ee4ffdd3ed489b04003273b01450f50</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_NAME_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a61201e94cb60ef797e3b59024ef38aae</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_LABEL_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>ac3dc5af7278d7e93e7d36202ae31c3d9</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_VALUE_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>af4b45d3f872b825c34e3b8fdc9661d8f</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_UNIT_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a959e65de6b1fe0a47e73ccac238229a3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_NOTE_LEN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>afd7da2661f7a79a951b92ecb9535a006</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_NOTE_BREAK</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a30c5fe043d0a3b8f01b768f1daf4ad67</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_ICON_SIDE_MAX</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a9a35d70fdd8fbaf6e85e0f47cc706be7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_ASK_FRESH</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a42908c53ceb6b2d142ee97da212c874e</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_NO_GAUGE</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a857f3185fe3aa4bf1fe725f13021dc3f</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_KIND_EMPTY</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a9fdd3270c06aa35ac3e2a9edc7bce560</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_KIND_TEXT</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a140a523d4625900dfb9f19f75289655b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_KIND_NUMBER</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a3c36d069a45fa8a9f68513dc88f1c929</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_KIND_TIMESTAMP</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a781aabdd04e0f82b98bd368ffc1461ff</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_KIND_BOOLEAN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a1a9ded09889fc6b54b838916c36663a8</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_KIND_WAITING</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a09376c2ad56077949cfc768bec73046a</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_KIND_NO_PLUGIN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a619be8a7d4cc86392d03e68323b94299</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_KIND_UNAVAILABLE</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a161460bff6eda2b4d21615c8ea360b07</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PHONE_NO_LEVEL</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a605dd03e235d86fb34bc9fae7d950149</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WIRE_NO_PLUGIN</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a2b02ee63879a504a231624dafcf53417</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_FORECAST_COLS</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a102929a83f0e748a60db5079d778b530</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_NO_TEMP</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>ad0b45ae6054fd351cb661c9732c85f49</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WX_FORECAST_NIGHT_BIT</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>abc4a5b3638a2e2195948cc82481cc705</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_REQUEST_FULL</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>a64a4a567320a2aa7601c97c663e9a399</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_REQUEST_FRESH</name>
      <anchorfile>wire__caps_8g_8h.html</anchorfile>
      <anchor>af3f7cd976bebfe18d94f7bd7ba7f0c6c</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wire_read.h</name>
    <path>src/c/core/wire/</path>
    <filename>wire__read_8h.html</filename>
    <includes id="bytes__le_8h" name="bytes_le.h" local="yes" import="no" module="no" objc="no">io/bytes_le.h</includes>
    <member kind="function" static="yes">
      <type>static int32_t</type>
      <name>wire_int_or</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaac313f9ba01fb8da75be8388287f9a7a</anchor>
      <arglist>(bool is_signed, uint16_t length, const uint8_t *value, int32_t fallback)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>wire_cstring_terminated</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga700d7a3380b25b5472c1b580502b9b3e</anchor>
      <arglist>(const char *s, uint16_t length)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int32_t</type>
      <name>wire_digits_or</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaed7baf2dfca7dd9ada03434d0777b788</anchor>
      <arglist>(const char *text, int32_t fallback)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>appmessage.c</name>
    <path>src/c/pebble/io/appmessage/</path>
    <filename>appmessage_8c.html</filename>
    <includes id="appmessage__stores_8h" name="appmessage_stores.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_stores.h</includes>
    <includes id="appmessage__features_8h" name="appmessage_features.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_features.h</includes>
    <includes id="callback__list_8h" name="callback_list.h" local="yes" import="no" module="no" objc="no">io/callback_list.h</includes>
    <includes id="outbox__queue_8h" name="outbox_queue.h" local="yes" import="no" module="no" objc="no">io/outbox_queue.h</includes>
    <includes id="tuple__read_8h" name="tuple_read.h" local="yes" import="no" module="no" objc="no">io/tuple_read.h</includes>
    <includes id="scale_8h" name="scale.h" local="yes" import="no" module="no" objc="no">math/scale.h</includes>
    <includes id="phone__level_8h" name="phone_level.h" local="yes" import="no" module="no" objc="no">wire/phone_level.h</includes>
    <includes id="log_8h" name="log.h" local="yes" import="no" module="no" objc="no">system/log.h</includes>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <class kind="struct">[struct].s_handlers</class>
    <member kind="define">
      <type>#define</type>
      <name>LONG_TEXT_SLOTS</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a607bc5e3a81b20d34dfbfb01427b83b5</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>INBOX_COMPLETE_MAX</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>ac83cbad686c149f4be2c8eeac589ca97</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>REQUEST_RETRY_MAX</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a74e58c793ca8409dc757bf0059fff54d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>REQUEST_RETRY_DELAY_MS</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>aa5fb091797fee70e44b207aad9233dd7</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_weather</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga8760e9417f2f894915a0950dc1fdab07</anchor>
      <arglist>(WeatherHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_coords</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7c64814ef2b8dcd4ee38743e31fb58d2</anchor>
      <arglist>(CoordsHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_settings_changed</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gad9d1d40d059728d240df1d07fd713323</anchor>
      <arglist>(SettingsChangedHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_unit_changed</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab58b5b73b9f4c46fa2b249e2378b71b3</anchor>
      <arglist>(UnitChangedHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_stock_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga45a5f177aabba862b779b38b5b4ed288</anchor>
      <arglist>(StockStripHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_calendar_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga1ab2899a032be1fe4ab307e70f8bf3cd</anchor>
      <arglist>(CalendarStripHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_crypto_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7d22a751e2606b77361fc71c605b3aa7</anchor>
      <arglist>(StockStripHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_phone_battery</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga067bf9e32b6a13413d5157b17e86147c</anchor>
      <arglist>(PhoneBatteryHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_music</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga757a519d948bf39e5414b62761c20593</anchor>
      <arglist>(MusicHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_music_no_plugin</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga19d4f00dc65f9c0b71a0335f87d10068</anchor>
      <arglist>(MusicNoPluginHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_music_art</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga4ae46c9fecd1398f3fcf16d666ba2c4f</anchor>
      <arglist>(MusicArtHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_readings_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab9e3dd2b2fb3fc623b342bd2aea47d0c</anchor>
      <arglist>(ReadingsHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_readings_icon</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gadd7af28906be5ced02827dd0d6b9b345</anchor>
      <arglist>(ReadingsHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_set_long_text</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga678097ce4bd264a3488b7aa2e029d35b</anchor>
      <arglist>(uint32_t key, uint16_t cap, LongTextProvider provider, LongTextReceiver receiver)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_add_inbox_complete</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga502ebf1b6d9c87b77f5f708cd7424f86</anchor>
      <arglist>(InboxCompleteHandler cb)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>pump</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a5f7778c42828f5ddb907706658b382e8</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>settings_reply_size</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>abb7f7e97f2dd93df0449b3f9bdc9c96a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>send_job</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a8227736a721829bfecf2b2649e296d98</anchor>
      <arglist>(OutboxKind kind)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>enqueue</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a4d5c99898dbd4b6c81ee21ab84e99965</anchor>
      <arglist>(OutboxKind kind, int retries)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>enqueue_changed</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a7f7526b9f4174ab6b33098e167798af3</anchor>
      <arglist>(OutboxKind kind, bool changed)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>enqueue_shown</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a0634e145e1fa9873a56bbc18a35e01f8</anchor>
      <arglist>(OutboxKind kind, bool *shown, bool wanted)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>retry_pass</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>aa69231abc10b6f39ee8277edc53f1e11</anchor>
      <arglist>(void *data)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_weather</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaf552756e4da1e1818775bb984bdd36c0</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_stock</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gac7dbcd76bf92e5bbf684d2c9849b5ebf</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_stock</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga71a8198da675ba8f53d017e5b94bd2c4</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_calendar</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gac18380f0c5fdc613452b569ef4d88c35</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_phone</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga65ada3fd289956eb8297c91927fad985</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_phone</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga10253f63237c35a8ab75a86fea4f8554</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_crypto</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaab577472f4f9a4e74bee153be6c4784e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_crypto</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga37d2b8d14e84c4566e3f98d5086d4a11</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_music</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga9c7f2e2781d3b6f639b9ce19a5628a1f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_music</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7c1c49ecbcf5bf2f810e31d8ec5c45ed</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_readings</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga9fa33249eb89698468cefbf4eed06354</anchor>
      <arglist>(uint32_t ask)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>settings_moved</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a9c36aa246f322e39c27102ab89952c51</anchor>
      <arglist>(bool layout_changed, uint8_t unit_before, bool restoring)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>appmessage_settings_previewing</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga264501de18e2783cc7971893ee5c3707</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>inbox_received_callback</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a0d534305af0a10edbc3c427bae3e975c</anchor>
      <arglist>(DictionaryIterator *iterator, void *context)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>inbox_dropped_callback</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a84466f8e93f6160cfe1de858608d07ce</anchor>
      <arglist>(AppMessageResult reason, void *context)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>outbox_failed_callback</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a6b185c8da29188c8cae40cdca98e100b</anchor>
      <arglist>(DictionaryIterator *iter, AppMessageResult reason, void *context)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>outbox_sent_callback</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a0369d40d54958ca96f392694cf507399</anchor>
      <arglist>(DictionaryIterator *iter, void *context)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_open</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab954f122b1dd5b44dfd5bda314c53831</anchor>
      <arglist>(uint32_t inbox_size)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static struct @316142136073041314103207360313160174370277271221</type>
      <name>s_handlers</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>af3ad3bd6e692d8ce103607ad70171a46</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static LongText</type>
      <name>s_long_text</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a482a72297a6098cbfdda3d77857362c5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static LongText</type>
      <name>s_kept_text</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a0e4cc8d7bda8e9ed7e338dc1a417a639</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_opened</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>ac6de0113496e2a28d7913610d43b979d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static LongText *const</type>
      <name>s_long_texts</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a8be7735512c9970eeb554a284f1fa188</anchor>
      <arglist>[]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static CallbackListFn</type>
      <name>s_inbox_complete_entries</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a69c5d4c123fa7eb457ceaddd0a25358c</anchor>
      <arglist>[INBOX_COMPLETE_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static CallbackList</type>
      <name>s_inbox_complete</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a45764b077cf30a455153937be9f4684b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static OutboxQueue</type>
      <name>s_outbox</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a1a96284017193cf901d1b43de9d74204</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static AppTimer *</type>
      <name>s_retry_timer</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a1c284c34e48865d6cc11ec3e4f893a1e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_outbox_size</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a7c4c02490661b71985034c11410d24fa</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>REQUEST_RETRY_MAX</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>a74e58c793ca8409dc757bf0059fff54d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>REQUEST_RETRY_DELAY_MS</name>
      <anchorfile>appmessage_8c.html</anchorfile>
      <anchor>aa5fb091797fee70e44b207aad9233dd7</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>appmessage.h</name>
    <path>src/c/pebble/io/appmessage/</path>
    <filename>appmessage_8h.html</filename>
    <includes id="long__text_8h" name="long_text.h" local="yes" import="no" module="no" objc="no">io/long_text.h</includes>
    <member kind="typedef">
      <type>void(*)</type>
      <name>SettingsChangedHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaa75e1339172964d75887a1c2b7b464fe</anchor>
      <arglist>(bool time_or_date_changed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_settings_changed</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gad9d1d40d059728d240df1d07fd713323</anchor>
      <arglist>(SettingsChangedHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_set_long_text</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga678097ce4bd264a3488b7aa2e029d35b</anchor>
      <arglist>(uint32_t key, uint16_t cap, LongTextProvider provider, LongTextReceiver receiver)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_open</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab954f122b1dd5b44dfd5bda314c53831</anchor>
      <arglist>(uint32_t inbox_size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_weather</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaf552756e4da1e1818775bb984bdd36c0</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>appmessage_features.h</name>
    <path>src/c/pebble/io/appmessage/</path>
    <filename>appmessage__features_8h.html</filename>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <includes id="plugin__source_8h" name="plugin_source.h" local="yes" import="no" module="no" objc="no">system/settings/plugin_source.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>APPMESSAGE_HAS_WEATHER</name>
      <anchorfile>appmessage__features_8h.html</anchorfile>
      <anchor>a3aba6bce2b80ffd9a7451b8e3156b002</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>APPMESSAGE_HAS_LOCATION</name>
      <anchorfile>appmessage__features_8h.html</anchorfile>
      <anchor>ac8ca4974136fb295f05597a68462a938</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_FACE_SLOTS</name>
      <anchorfile>appmessage__features_8h.html</anchorfile>
      <anchor>ad0c79f928441b79e183fb8d6b328364b</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>appmessage_stores.h</name>
    <path>src/c/pebble/io/appmessage/</path>
    <filename>appmessage__stores_8h.html</filename>
    <includes id="appmessage_8h" name="appmessage.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage.h</includes>
    <includes id="weather__reading_8h" name="weather_reading.h" local="yes" import="no" module="no" objc="no">weather/weather_reading.h</includes>
    <member kind="typedef">
      <type>void(*)</type>
      <name>WeatherHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga5e383acfcc7c48eb2dd8caac176bf5cb</anchor>
      <arglist>(const WeatherMessage *msg)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>CoordsHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga59b6055d84a446d8b469ba7ef8883030</anchor>
      <arglist>(const char *lat, const char *lon)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>UnitChangedHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga6fb408316f6f72341bf67751cdbd36d9</anchor>
      <arglist>(bool fahrenheit)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>StockStripHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaad5cc31baad613ac137e95653cdab162</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>CalendarStripHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaea56a19672a4978e838e9d0a8753405b</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>PhoneBatteryHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab43d16e4f4337a52a7e9d4befa90b848</anchor>
      <arglist>(int level)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>MusicHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga91efba350e00e340bfd106ee9aff0238</anchor>
      <arglist>(const char *title, const char *artist, bool playing)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>MusicNoPluginHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gad9e878bfeda433149797d8e0547f4c6e</anchor>
      <arglist>(bool no_plugin)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>MusicArtHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3abd6ef7d9cd8ce0d218fd9e848ea8f7</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>ReadingsHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaf0c789f90102b932af89ddc0304610f6</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>InboxCompleteHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaae586b1981cefa58e0284ec05e167205</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_weather</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga8760e9417f2f894915a0950dc1fdab07</anchor>
      <arglist>(WeatherHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_coords</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7c64814ef2b8dcd4ee38743e31fb58d2</anchor>
      <arglist>(CoordsHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_unit_changed</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab58b5b73b9f4c46fa2b249e2378b71b3</anchor>
      <arglist>(UnitChangedHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_stock_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga45a5f177aabba862b779b38b5b4ed288</anchor>
      <arglist>(StockStripHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_crypto_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7d22a751e2606b77361fc71c605b3aa7</anchor>
      <arglist>(StockStripHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_calendar_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga1ab2899a032be1fe4ab307e70f8bf3cd</anchor>
      <arglist>(CalendarStripHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_phone_battery</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga067bf9e32b6a13413d5157b17e86147c</anchor>
      <arglist>(PhoneBatteryHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_music</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga757a519d948bf39e5414b62761c20593</anchor>
      <arglist>(MusicHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_music_no_plugin</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga19d4f00dc65f9c0b71a0335f87d10068</anchor>
      <arglist>(MusicNoPluginHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_music_art</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga4ae46c9fecd1398f3fcf16d666ba2c4f</anchor>
      <arglist>(MusicArtHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_readings_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab9e3dd2b2fb3fc623b342bd2aea47d0c</anchor>
      <arglist>(ReadingsHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_readings_icon</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gadd7af28906be5ced02827dd0d6b9b345</anchor>
      <arglist>(ReadingsHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>appmessage_settings_previewing</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga264501de18e2783cc7971893ee5c3707</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_add_inbox_complete</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga502ebf1b6d9c87b77f5f708cd7424f86</anchor>
      <arglist>(InboxCompleteHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_stock</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gac7dbcd76bf92e5bbf684d2c9849b5ebf</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_stock</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga71a8198da675ba8f53d017e5b94bd2c4</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_calendar</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gac18380f0c5fdc613452b569ef4d88c35</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_phone</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga65ada3fd289956eb8297c91927fad985</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_phone</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga10253f63237c35a8ab75a86fea4f8554</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_crypto</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaab577472f4f9a4e74bee153be6c4784e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_crypto</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga37d2b8d14e84c4566e3f98d5086d4a11</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_music</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga9c7f2e2781d3b6f639b9ce19a5628a1f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_music</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7c1c49ecbcf5bf2f810e31d8ec5c45ed</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_readings</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga9fa33249eb89698468cefbf4eed06354</anchor>
      <arglist>(uint32_t ask)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>long_text.c</name>
    <path>src/c/pebble/io/</path>
    <filename>long__text_8c.html</filename>
    <includes id="long__text_8h" name="long_text.h" local="yes" import="no" module="no" objc="no">io/long_text.h</includes>
    <includes id="log_8h" name="log.h" local="yes" import="no" module="no" objc="no">system/log.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>long_text_set</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga0cb475e40797328cd99e356a3412e8c5</anchor>
      <arglist>(LongText *slot, uint32_t key, uint16_t cap, LongTextProvider provider, LongTextReceiver receiver, bool opened)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_fits</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga8d4c5f00c23e024894270391fb1f75aa</anchor>
      <arglist>(uint32_t text_bytes, uint32_t reply_bytes, uint32_t outbox_max, uint32_t inbox_room)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_take</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaae1355b5a8b3c867d0d96329f76343c7</anchor>
      <arglist>(uint32_t text_bytes, uint32_t *reply_bytes, uint32_t outbox_max, uint32_t *inbox_left)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>long_text_held</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gafe9a63bc1dca334c9b7e8a191ad638d9</anchor>
      <arglist>(const LongText *slot, char *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_arrived</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gae41cbb38ef15413be76eead3aa97d4f5</anchor>
      <arglist>(const LongText *slot, const char *text)</arglist>
    </member>
    <member kind="function">
      <type>size_t</type>
      <name>long_text_piece</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaec48e2f73e62d0f4d95e0662ceff1b0c</anchor>
      <arglist>(const char *text, uint8_t index, const char **start)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>long_text.h</name>
    <path>src/c/pebble/io/</path>
    <filename>long__text_8h.html</filename>
    <class kind="struct">LongText</class>
    <member kind="define">
      <type>#define</type>
      <name>LONG_TEXT_CAP_MAX</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga342e9f4df8f2a749f12bfd1dba4a05b3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>LONG_TEXT_PIECE</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga60090379793fde38cbbcf0aeeb7c4ee3</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>LongTextReceiver</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga0f8e59f3f412d280af3f7e20dff33fd1</anchor>
      <arglist>(const char *text)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>LongTextProvider</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga9b2a1b8b90fa7cf1728ca359af72042c</anchor>
      <arglist>(char *out, size_t size)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_set</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga0cb475e40797328cd99e356a3412e8c5</anchor>
      <arglist>(LongText *slot, uint32_t key, uint16_t cap, LongTextProvider provider, LongTextReceiver receiver, bool opened)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_fits</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga8d4c5f00c23e024894270391fb1f75aa</anchor>
      <arglist>(uint32_t text_bytes, uint32_t reply_bytes, uint32_t outbox_max, uint32_t inbox_room)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_take</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaae1355b5a8b3c867d0d96329f76343c7</anchor>
      <arglist>(uint32_t text_bytes, uint32_t *reply_bytes, uint32_t outbox_max, uint32_t *inbox_left)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>long_text_held</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gafe9a63bc1dca334c9b7e8a191ad638d9</anchor>
      <arglist>(const LongText *slot, char *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_arrived</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gae41cbb38ef15413be76eead3aa97d4f5</anchor>
      <arglist>(const LongText *slot, const char *text)</arglist>
    </member>
    <member kind="function">
      <type>size_t</type>
      <name>long_text_piece</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaec48e2f73e62d0f4d95e0662ceff1b0c</anchor>
      <arglist>(const char *text, uint8_t index, const char **start)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>outbox_queue.h</name>
    <path>src/c/pebble/io/</path>
    <filename>outbox__queue_8h.html</filename>
    <includes id="appmessage__features_8h" name="appmessage_features.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_features.h</includes>
    <class kind="struct">OutboxJob</class>
    <class kind="struct">OutboxQueue</class>
    <member kind="define">
      <type>#define</type>
      <name>OUTBOX_PHONE_SLOTS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gadaf079e1656e97a39ec7774e22eb9703</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>OUTBOX_MUSIC_SLOTS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga96bed56e5b3532f2e5e466e3270c88c3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>OUTBOX_CRYPTO_SLOTS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga2ae89e5840ceb52b80e66a2f58beb43b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>OUTBOX_READINGS_SLOTS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3750e442c6dc44c69e82ec03a385c677</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>OUTBOX_QUEUE_MAX</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gacb075235dabec7bf871cfc5698a42526</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>OutboxKind</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga247b62ae1a0fa87cef6e3e8b7f738f17</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_NONE</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a7d25a430a1d15cc7f34d60d396174dc8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_WEATHER</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17ab990da3519ee9e75a966f64b2a9fde49</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_SETTINGS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a761144dce82352e049fa8cf0c4817b1c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_FRESH</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a4abf64336b0b394adc142475e4687010</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_STOCK</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a1f1d2bff0cb91b1bde99a9eef0459e14</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_CALENDAR</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a2061a1a93d2450838ff186868e6b3345</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_PHONE</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17ad6a78861619811337738c08f22a0b1e2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_MUSIC</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a5d61cb24ce9b5121048d838f523ae81f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_CRYPTO</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a451f37dfc9dc5e2d1e57ba5ddbf59c08</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_READINGS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a31c1c24e315d8733e64617dfcb5a72b4</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_busy</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga2c94fc09107a6527a82ec145fd784a9d</anchor>
      <arglist>(const OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_holds</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3a9da78397613b68ff0e70fd4b993fc4</anchor>
      <arglist>(const OutboxJob *jobs, int count, OutboxKind kind)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_append</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaf73ae5a76593fd065f11695828467c63</anchor>
      <arglist>(OutboxQueue *outbox, OutboxKind kind, int retries)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_pending</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga6f6fa750435ac4704bb55298be9b7e27</anchor>
      <arglist>(const OutboxQueue *outbox, OutboxKind kind)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_push</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga219aad77cbe9215d9c3cd1aacd33a457</anchor>
      <arglist>(OutboxQueue *outbox, OutboxKind kind, int retries)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_queued</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga61f141d0e03b5998406b6e8ba6001f37</anchor>
      <arglist>(const OutboxQueue *outbox, OutboxKind kind)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_unwritten</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3cce5694e5e68786ffd45d9cbda6c365</anchor>
      <arglist>(const OutboxQueue *outbox, OutboxKind kind)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_push_changed</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga0a47c1a67c21a2a9d395230901f44f42</anchor>
      <arglist>(OutboxQueue *outbox, OutboxKind kind, int retries)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>outbox_pop_front</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaa5025f0a1f281cb9b6b3f74c2a7f7481</anchor>
      <arglist>(OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>outbox_take_head</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga821df0e180a04bb345ca338f3d6829e4</anchor>
      <arglist>(OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static OutboxJob</type>
      <name>outbox_release</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gabf4958a2b2c2b9310e9c3dde7d76e18d</anchor>
      <arglist>(OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>outbox_hold_failed</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga1a93146eec16ce495449829a38274d31</anchor>
      <arglist>(OutboxQueue *outbox, OutboxJob job)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>outbox_retry_pass</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga66fb285ede9868f85fbaa10fe36ebbba</anchor>
      <arglist>(OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>outbox_clear</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7a65d4b95956b231936a0de61759fca9</anchor>
      <arglist>(OutboxQueue *outbox)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readings_kept.c</name>
    <path>src/c/pebble/io/</path>
    <filename>readings__kept_8c.html</filename>
    <includes id="readings__kept_8h" name="readings_kept.h" local="yes" import="no" module="no" objc="no">io/readings_kept.h</includes>
    <includes id="long__text_8h" name="long_text.h" local="yes" import="no" module="no" objc="no">io/long_text.h</includes>
    <includes id="log_8h" name="log.h" local="yes" import="no" module="no" objc="no">system/log.h</includes>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <member kind="function">
      <type>void</type>
      <name>readings_kept_write</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga172d5742b284c2171c60196e1d950913</anchor>
      <arglist>(char *out, size_t size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_kept_store</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga68667765b0c93de46f14769cc5999a44</anchor>
      <arglist>(const char *text)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readings_kept.h</name>
    <path>src/c/pebble/io/</path>
    <filename>readings__kept_8h.html</filename>
    <member kind="function">
      <type>void</type>
      <name>readings_kept_write</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga172d5742b284c2171c60196e1d950913</anchor>
      <arglist>(char *out, size_t size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_kept_store</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga68667765b0c93de46f14769cc5999a44</anchor>
      <arglist>(const char *text)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>calendar_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>calendar__store_8c.html</filename>
    <includes id="calendar__store_8h" name="calendar_store.h" local="yes" import="no" module="no" objc="no">io/stores/calendar_store.h</includes>
    <includes id="appmessage__stores_8h" name="appmessage_stores.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_stores.h</includes>
    <includes id="store__cadence_8h" name="store_cadence.h" local="yes" import="no" module="no" objc="no">io/stores/store_cadence.h</includes>
    <includes id="store__persist_8h" name="store_persist.h" local="yes" import="no" module="no" objc="no">io/stores/store_persist.h</includes>
    <includes id="store__fetch_8h" name="store_fetch.h" local="yes" import="no" module="no" objc="no">io/stores/store_fetch.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <class kind="struct">CalendarPersist</class>
    <class kind="struct">[struct].s_state</class>
    <member kind="define">
      <type>#define</type>
      <name>CALENDAR_FIRST_POLL_MS</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>a73139d62bf8fca78148767c7d0c96938</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>CALENDAR_PERSIST_SLOTS</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>a6e53a2809a0e3f9ee7c3f806191d7c58</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>reset_state</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>a9fbef29f6a0a976770a3055c37a35d95</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>persist_save</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>a7929b94f95a6b9dba4c3af1f4ee2acd2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>apply_seed</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>ac1b0e8487bbcc44a33b7c5d631d628e1</anchor>
      <arglist>(const CalendarSeed *seed)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_calendar_strip</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>a1ad7346f70a3c6902ddca4acf2a83838</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>cadence_poll</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>ac219f20bf18466869ec6ecc7820e97a6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>calendar_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga83e9c3f206ad5ced9e3d6c50cb0fa96b</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>calendar_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad9d0b53b9a4f189dd3a591801401ec35</anchor>
      <arglist>(CalendarConfig cfg, const CalendarSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>const CalendarStrip *</type>
      <name>calendar_store_strip</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabbe75636f8fd3bbc25e5907b8b703478</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const CalendarEvent *</type>
      <name>calendar_store_event</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3b326a92ec3b996da7b21ffe32934106</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>calendar_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga53bd3d81fba50d07ccee2739d53c22ae</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static struct @333057173063067325370144265362001102161165156072</type>
      <name>s_state</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>a5cec17681bdc44c7f6b9742712dacf24</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static void(*)</type>
      <name>s_cb</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>a0d75601f9ac1a6725c17065d338a664a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static StoreFetch</type>
      <name>s_fetch</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>af962c600172c1bf7e33a007776cba2ab</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_persist_key</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>afc1e32c72630b62007536cb95f77bb07</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_saved_sum</name>
      <anchorfile>calendar__store_8c.html</anchorfile>
      <anchor>afd6bfed4583dc043e4cb212594733f97</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>calendar_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>calendar__store_8h.html</filename>
    <includes id="calendar__wire_8h" name="calendar_wire.h" local="yes" import="no" module="no" objc="no">wire/calendar_wire.h</includes>
    <class kind="struct">CalendarConfig</class>
    <class kind="struct">CalendarSeed</class>
    <member kind="function">
      <type>void</type>
      <name>calendar_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad9d0b53b9a4f189dd3a591801401ec35</anchor>
      <arglist>(CalendarConfig cfg, const CalendarSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>calendar_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga83e9c3f206ad5ced9e3d6c50cb0fa96b</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const CalendarStrip *</type>
      <name>calendar_store_strip</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabbe75636f8fd3bbc25e5907b8b703478</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const CalendarEvent *</type>
      <name>calendar_store_event</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3b326a92ec3b996da7b21ffe32934106</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>calendar_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga53bd3d81fba50d07ccee2739d53c22ae</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>crypto_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>crypto__store_8c.html</filename>
    <includes id="crypto__store_8h" name="crypto_store.h" local="yes" import="no" module="no" objc="no">io/stores/crypto_store.h</includes>
    <includes id="appmessage__stores_8h" name="appmessage_stores.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_stores.h</includes>
    <includes id="appmessage__features_8h" name="appmessage_features.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_features.h</includes>
    <includes id="quote__store_8h" name="quote_store.h" local="yes" import="no" module="no" objc="no">io/stores/quote_store.h</includes>
    <includes id="store__cadence_8h" name="store_cadence.h" local="yes" import="no" module="no" objc="no">io/stores/store_cadence.h</includes>
    <includes id="store__persist_8h" name="store_persist.h" local="yes" import="no" module="no" objc="no">io/stores/store_persist.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>CRYPTO_FIRST_ASK_MS</name>
      <anchorfile>crypto__store_8c.html</anchorfile>
      <anchor>afad462cfc8bb3ea158e4e10662d0563b</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_crypto_strip</name>
      <anchorfile>crypto__store_8c.html</anchorfile>
      <anchor>a1b528ac0e25050c0612ba883d0b05fbe</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>cadence_poll</name>
      <anchorfile>crypto__store_8c.html</anchorfile>
      <anchor>ac219f20bf18466869ec6ecc7820e97a6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>crypto_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga347929caeda59a05cbfeee3a0c3710f8</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>crypto_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf85e9c16b24f3a8c7e4417b9df7f2ede</anchor>
      <arglist>(CryptoConfig cfg, const CryptoSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>const StockSlot *</type>
      <name>crypto_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0e2dd63c14df31851de4d12c7219ed90</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const QuoteKind</type>
      <name>CRYPTO_KIND</name>
      <anchorfile>crypto__store_8c.html</anchorfile>
      <anchor>a12db6f95a9de0719e5b773cca6c3fefb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static QuoteStore</type>
      <name>s_store</name>
      <anchorfile>crypto__store_8c.html</anchorfile>
      <anchor>ac978019f05f68452a934ff09ee9a728b</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>crypto_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>crypto__store_8h.html</filename>
    <includes id="stock__wire_8h" name="stock_wire.h" local="yes" import="no" module="no" objc="no">wire/stock_wire.h</includes>
    <class kind="struct">CryptoConfig</class>
    <class kind="struct">CryptoSeed</class>
    <member kind="function">
      <type>void</type>
      <name>crypto_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf85e9c16b24f3a8c7e4417b9df7f2ede</anchor>
      <arglist>(CryptoConfig cfg, const CryptoSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>crypto_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga347929caeda59a05cbfeee3a0c3710f8</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const StockSlot *</type>
      <name>crypto_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0e2dd63c14df31851de4d12c7219ed90</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>health_hr_day.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>health__hr__day_8c.html</filename>
    <includes id="health__store_8h" name="health_store.h" local="yes" import="no" module="no" objc="no">io/stores/health_store.h</includes>
    <includes id="health__store__parts_8h" name="health_store_parts.h" local="yes" import="no" module="no" objc="no">io/stores/health_store_parts.h</includes>
    <includes id="store__sum_8h" name="store_sum.h" local="yes" import="no" module="no" objc="no">io/stores/store_sum.h</includes>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>hr_day_roll</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a9d8da02696f28e5400fc6edb7b6e7bc6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>add_record_hr</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>af161a06c28e6fcaef55b01b2e08d1fe0</anchor>
      <arglist>(int hour, const HealthMinuteData *record, void *context)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>read_hr_day</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a609b81fd914cb0e3fb55f6958077a55a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>hr_day_first_read</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a3083e45022ac37f47439277d8b78ec74</anchor>
      <arglist>(void *data)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>hr_day_start</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a948fb5e0ac39e379ab5ea8244405fc64</anchor>
      <arglist>(const HealthConfig *cfg, const HealthSeed *seed)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>hr_day_heart_rate</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a60130fe502016c220e3e9bf645e7df61</anchor>
      <arglist>(int hr, bool from_event)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>hr_day_poll</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a192123c01290bc19ee65310b57597030</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>hr_day_sum</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>abd07b42daafec72c85e9afdf5ded77bd</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const HrDay *</type>
      <name>health_store_hr_day</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa83227ebe779ce764a7ce57df3311f77</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static HrDay</type>
      <name>s_day</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a8d174e6ec36fac03d6fe809d28854796</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart</type>
      <name>health_part_hr_day</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga41c920e1c1687197b86fcae1bd17c5aa</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static time_t</type>
      <name>s_day_start</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>ac33dd9862e573600e675c24ddc6ae894</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static time_t</type>
      <name>s_from_min</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a66e299376bc633cef478aefa25e9e265</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static time_t</type>
      <name>s_last_min</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a8edbb611e8d38fd3296c3cdc8e3c21e3</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_pending</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a92320ccd45668277bda8c95946d10c01</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static time_t</type>
      <name>s_day_start</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>ac33dd9862e573600e675c24ddc6ae894</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static time_t</type>
      <name>s_from_min</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a66e299376bc633cef478aefa25e9e265</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static time_t</type>
      <name>s_last_min</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a8edbb611e8d38fd3296c3cdc8e3c21e3</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_pending</name>
      <anchorfile>health__hr__day_8c.html</anchorfile>
      <anchor>a92320ccd45668277bda8c95946d10c01</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>health_hr_history.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>health__hr__history_8c.html</filename>
    <includes id="health__store_8h" name="health_store.h" local="yes" import="no" module="no" objc="no">io/stores/health_store.h</includes>
    <includes id="health__store__parts_8h" name="health_store_parts.h" local="yes" import="no" module="no" objc="no">io/stores/health_store_parts.h</includes>
    <includes id="store__persist_8h" name="store_persist.h" local="yes" import="no" module="no" objc="no">io/stores/store_persist.h</includes>
    <includes id="minute__window_8h" name="minute_window.h" local="yes" import="no" module="no" objc="no">health/minute_window.h</includes>
    <class kind="struct">HealthSaved</class>
    <class kind="struct">[struct].s_window</class>
    <member kind="define">
      <type>#define</type>
      <name>HR_HISTORY_MINUTES</name>
      <anchorfile>health__hr__history_8c.html</anchorfile>
      <anchor>a565e5d788d520b3a16db7c546e9ee7b3</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>read_hr_history</name>
      <anchorfile>health__hr__history_8c.html</anchorfile>
      <anchor>ae75b734a66f178f0637203c5db0fecf1</anchor>
      <arglist>(time_t now_min)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>persist_save</name>
      <anchorfile>health__hr__history_8c.html</anchorfile>
      <anchor>a7929b94f95a6b9dba4c3af1f4ee2acd2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>hr_history_advance</name>
      <anchorfile>health__hr__history_8c.html</anchorfile>
      <anchor>abec475d019d9d8e7a8f2b899624e41bb</anchor>
      <arglist>(time_t now_min)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>hr_history_start</name>
      <anchorfile>health__hr__history_8c.html</anchorfile>
      <anchor>ac79f49d2a9ea2683c20afefe11c19f68</anchor>
      <arglist>(const HealthConfig *cfg, const HealthSeed *seed)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>hr_history_heart_rate</name>
      <anchorfile>health__hr__history_8c.html</anchorfile>
      <anchor>a6c566426a31bca1a22dab9207831e9ce</anchor>
      <arglist>(int hr, bool from_event)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>hr_history_sum</name>
      <anchorfile>health__hr__history_8c.html</anchorfile>
      <anchor>aea3fe99399ab8e8006eb9838f5b1d218</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const uint8_t *</type>
      <name>health_store_hr_history</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab42f7ec6f1b3c4b0403d76027e1a856e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static struct @057071061146157263371363233006106142166035206323</type>
      <name>s_window</name>
      <anchorfile>health__hr__history_8c.html</anchorfile>
      <anchor>aa5f9a2880b003e432c66f242c07f2f70</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_live</name>
      <anchorfile>health__hr__history_8c.html</anchorfile>
      <anchor>a86591675781beec649ac9e8db3485c4f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_persist_key</name>
      <anchorfile>health__hr__history_8c.html</anchorfile>
      <anchor>afc1e32c72630b62007536cb95f77bb07</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart</type>
      <name>health_part_hr_history</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab3c6bccf52afd82d7b55d77836e6ae39</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>health_hrv.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>health__hrv_8c.html</filename>
    <includes id="health__hrv_8h" name="health_hrv.h" local="yes" import="no" module="no" objc="no">io/stores/health_hrv.h</includes>
    <includes id="hrv__run_8h" name="hrv_run.h" local="yes" import="no" module="no" objc="no">health/hrv_run.h</includes>
    <includes id="hrv__motion_8h" name="hrv_motion.h" local="yes" import="no" module="no" objc="no">health/hrv_motion.h</includes>
    <includes id="store__persist_8h" name="store_persist.h" local="yes" import="no" module="no" objc="no">io/stores/store_persist.h</includes>
    <class kind="struct">HrvSaved</class>
    <member kind="function" static="yes">
      <type>static int32_t</type>
      <name>steps_now</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>af42559c7602ff70bb8e7f95df9f61c29</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>steps_through</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a124963a78e7a449ee0fc362e0368814e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static HrvState</type>
      <name>burst_state</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>ad1e68f4522e89cf530f16fc0b97b5794</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>cannot_count</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>ad7194780c79904ef6f09ddc26dd1c27c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>note_burst</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>aa5502a859e4315cf11b57e1dbf94a892</anchor>
      <arglist>(int ms, uint32_t now_sec, bool counted)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>show</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a0471acb230fbd6e0a6823a71a4c51849</anchor>
      <arglist>(int ms, uint32_t now_sec)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>save_log</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a6972b5bfe6d44f0c3afb9030852e10be</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>local_day</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a5a3a8615b64a1e549d90fd2bb4349a45</anchor>
      <arglist>(uint32_t now_sec, int32_t *day, int *minute_of_day)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>record</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a1eec8cf29190373ee37ae2e9f1e6c501</anchor>
      <arglist>(int ms, uint32_t now_sec)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>request</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>ad69029585e2bff65f98182904a9704e2</anchor>
      <arglist>(uint16_t period_sec, uint32_t now_sec)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_accel</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>ac4213a7f97913295407406ce98253dc7</anchor>
      <arglist>(AccelData *data, uint32_t num_samples)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>accel_start</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>aef7990c4ff7e2751ac00c521ca69e9c5</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>accel_stop</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>aff955dd46087bcc8cf70260712acfd28</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>hold_drop</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a049a8ab3d3768f47b07b5fbaa51b6c1e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>hold_start</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a42875a5f566a2b6a83f9d1919c327b8e</anchor>
      <arglist>(uint32_t now_sec)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>end_burst</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>ac1780d65de6a66f21a84e95b43f6d0c0</anchor>
      <arglist>(int ms, uint32_t now_sec)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_on_gap</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga223234c2f0122059fd1706b2ff12e987</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_poll</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga364caae9b733dea62975ada41d355328</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>show_latest_logged</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>ac7ba8f136e68f64501250125318c7839</anchor>
      <arglist>(uint32_t now_sec)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>set_period</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a547d752da2836e12479ea4b389ab8dd7</anchor>
      <arglist>(uint16_t period_sec)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>set_rules</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>aef26fdf3fd37d6d8bb14556cb615d09a</anchor>
      <arglist>(const HrvConfig *hrv)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_start</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga380739d2f6003826a6e159375934b755</anchor>
      <arglist>(const HealthConfig *cfg, const HealthSeed *seed, void(*changed)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_set</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga6462e1a4d3589ef53b5951b2df5ec510</anchor>
      <arglist>(const HrvConfig *hrv)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_stop</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaeb21c567d464de358f3f62a99315af26</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_hrv_ms</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0ac4ace78fa451b80f418f1c9dbe1ada</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_hrv_measuring</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga372e93534744b6e53b18de37df9001f9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const HrvLog *</type>
      <name>health_hrv_log</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga72d9d6bfe8bca402429ac3e0c09845ae</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_hrv_recent</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4d9e68b5550cc8cf8ca340322883a01b</anchor>
      <arglist>(int back, HrvBurst *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_hrv_live</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab389960f3a525c0eaf80a93a62171c5f</anchor>
      <arglist>(int *score, int *steps, int *held_sec)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_hrv_still_mg</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga07a3890b8ec14d604f9c33f3882885fb</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_hrv_walk_steps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3681a65febb8fb93ba84f3413ffac786</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_hrv_settle_gaps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa0582954b31101fd5c9649ac6a4c3b19</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static HrvRun</type>
      <name>s_run</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>aa3c21f0ec1e161155b8b2fe7cb2e5291</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static int</type>
      <name>s_ms</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>aca152a3645dcb8c3933853ab8af41c95</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_measured_at</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a3120fa28716868a7c09e026ffc878775</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint16_t</type>
      <name>s_period_sec</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a96eedd3090f06d509f7d7f0a2ca7e989</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_live</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a86591675781beec649ac9e8db3485c4f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_sampling</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a8d4a86d5635c31a11d143e4fd123c9e7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_asked_at</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a77c41e71b2b50e50f053d76bb07b1ea5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_gap_at</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a06dbba63ed53d5f1029e282767549193</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_holding</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>aa86bece94dffaa772eb12a852ea724e9</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_settle</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>ad1eb2596701315dc1d2bb7d7a1422c54</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint16_t</type>
      <name>s_still_mg</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a31272f777c51281c6bb31af57950b97a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint16_t</type>
      <name>s_walk_steps</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>adbf964a3b7eabb1f38369e58b2d2d14e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_settle_gaps</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>abcfb4d77f0fc22dd2a8325e8dc1313a5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static HrvCount</type>
      <name>s_count</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>acf1886a7de20037aa5be621859c81bfd</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_accel_on</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a8f66f63f31c07291b181e5bae3bf9669</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static HrvMotion</type>
      <name>s_motion</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>aa05f21e513a6673438d6f61ff3f84152</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_held_since</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a3cf690cf6816b9f2893a1e2c572cf094</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static void(*)</type>
      <name>s_changed</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a469c36d4178c807f64b7d5d2e077c717</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_keep_all</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a3a2392ea513225daa7078cdb71928cbd</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_live_redraw</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a6c33dbe33460784c1fab01e4cbfe9070</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static int32_t</type>
      <name>s_steps_start</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a99dc978dbb9ca13788c701c4143b0893</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_hold_gaps</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a7eb962c39b492de944d2b3484dd3b8e6</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static HrvBurst</type>
      <name>s_recent</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a84f02e0024684d850d01e63ed2e54c8c</anchor>
      <arglist>[HRV_RECENT]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_recent_head</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>aae56ad3fcfd0ab68a634d6709ee6a043</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_persist_key</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>afc1e32c72630b62007536cb95f77bb07</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static HrvLog</type>
      <name>s_log</name>
      <anchorfile>health__hrv_8c.html</anchorfile>
      <anchor>a5ef77755d7fa4a69b8bbf13431d29220</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>health_hrv.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>health__hrv_8h.html</filename>
    <includes id="hrv__log_8h" name="hrv_log.h" local="yes" import="no" module="no" objc="no">health/hrv_log.h</includes>
    <includes id="health__store_8h" name="health_store.h" local="yes" import="no" module="no" objc="no">io/stores/health_store.h</includes>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_start</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga380739d2f6003826a6e159375934b755</anchor>
      <arglist>(const HealthConfig *cfg, const HealthSeed *seed, void(*changed)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_set</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga6462e1a4d3589ef53b5951b2df5ec510</anchor>
      <arglist>(const HrvConfig *hrv)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_on_gap</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga223234c2f0122059fd1706b2ff12e987</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_poll</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga364caae9b733dea62975ada41d355328</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_stop</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaeb21c567d464de358f3f62a99315af26</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_hrv_ms</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0ac4ace78fa451b80f418f1c9dbe1ada</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_hrv_measuring</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga372e93534744b6e53b18de37df9001f9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const HrvLog *</type>
      <name>health_hrv_log</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga72d9d6bfe8bca402429ac3e0c09845ae</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_hrv_recent</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4d9e68b5550cc8cf8ca340322883a01b</anchor>
      <arglist>(int back, HrvBurst *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_hrv_live</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab389960f3a525c0eaf80a93a62171c5f</anchor>
      <arglist>(int *score, int *steps, int *held_sec)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_hrv_still_mg</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga07a3890b8ec14d604f9c33f3882885fb</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_hrv_walk_steps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3681a65febb8fb93ba84f3413ffac786</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_hrv_settle_gaps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa0582954b31101fd5c9649ac6a4c3b19</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>health_step_history.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>health__step__history_8c.html</filename>
    <includes id="health__store_8h" name="health_store.h" local="yes" import="no" module="no" objc="no">io/stores/health_store.h</includes>
    <includes id="health__store__parts_8h" name="health_store_parts.h" local="yes" import="no" module="no" objc="no">io/stores/health_store_parts.h</includes>
    <includes id="store__sum_8h" name="store_sum.h" local="yes" import="no" module="no" objc="no">io/stores/store_sum.h</includes>
    <includes id="scale_8h" name="scale.h" local="yes" import="no" module="no" objc="no">math/scale.h</includes>
    <includes id="step__hours_8h" name="step_hours.h" local="yes" import="no" module="no" objc="no">health/step_hours.h</includes>
    <class kind="struct">[struct].s_hours</class>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>add_record_steps</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>a3fb4ed9255723df69b4c5e0238be8b26</anchor>
      <arglist>(int hour, const HealthMinuteData *record, void *context)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>read_step_hourly</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>ac5d29c457db49f5400731bc15fcb9c32</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>steps_first_read</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>a005cb76793b70941963f6480b8a38e8c</anchor>
      <arglist>(void *data)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>step_history_start</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>abe5b14e24afd654ebb1424945e9c7d85</anchor>
      <arglist>(const HealthConfig *cfg, const HealthSeed *seed)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>step_history_steps</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>acfce0af54967cea4c7432f55b04c265a</anchor>
      <arglist>(int steps)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>step_history_sum</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>ad0ec27b23c098487914dec579cfe2951</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const uint16_t *</type>
      <name>health_store_step_hourly</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga34ce959b4e7f9802230c7e1319b3bf28</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_step_hours</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga7f6eb32c1ad9a2a9ffa41d13dc507204</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static struct @210355151357034220336236057327220076034261254104</type>
      <name>s_hours</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>a2e906b2b92f6ee4e2395c0b2387f4b3c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_pending</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>a92320ccd45668277bda8c95946d10c01</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_no_timer</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>a658ff262f3d2e7fd0d12e963b290f7f3</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static int</type>
      <name>s_steps</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>a5f833cb8ed2204402eca026a668fb9e8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart</type>
      <name>health_part_step_history</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga81bcfdc1cea1875ac0c3a5140dc8d80d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static time_t</type>
      <name>s_cached_day</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>aded462fa2005d5b78ddcc2ec22a3c224</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static int</type>
      <name>s_settled_hours</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>a368b1a1c575f22bb1bcd8da8f13d0523</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static time_t</type>
      <name>s_cached_day</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>aded462fa2005d5b78ddcc2ec22a3c224</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static int</type>
      <name>s_settled_hours</name>
      <anchorfile>health__step__history_8c.html</anchorfile>
      <anchor>a368b1a1c575f22bb1bcd8da8f13d0523</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>health_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>health__store_8c.html</filename>
    <includes id="health__store_8h" name="health_store.h" local="yes" import="no" module="no" objc="no">io/stores/health_store.h</includes>
    <includes id="store__cadence_8h" name="store_cadence.h" local="yes" import="no" module="no" objc="no">io/stores/store_cadence.h</includes>
    <includes id="store__sum_8h" name="store_sum.h" local="yes" import="no" module="no" objc="no">io/stores/store_sum.h</includes>
    <includes id="health__hrv_8h" name="health_hrv.h" local="yes" import="no" module="no" objc="no">io/stores/health_hrv.h</includes>
    <includes id="health__store__parts_8h" name="health_store_parts.h" local="yes" import="no" module="no" objc="no">io/stores/health_store_parts.h</includes>
    <includes id="hrv__run_8h" name="hrv_run.h" local="yes" import="no" module="no" objc="no">health/hrv_run.h</includes>
    <includes id="hrv__shown_8h" name="hrv_shown.h" local="yes" import="no" module="no" objc="no">health/hrv_shown.h</includes>
    <class kind="struct">[struct].s_state</class>
    <member kind="define">
      <type>#define</type>
      <name>STATE_TOTALS_SIZE</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a05f7e461483e9b31e91eac739b05a0a6</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_PART_COUNT</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a7c28568717007967741130ef80d37059</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STEP_CATCHUP_HOURS</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>ae8aeac449ddb0996fbb979993bc46de9</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_metric_available</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab3d46e137f1e65f3e36baf89f1557b87</anchor>
      <arglist>(HealthMetric metric, time_t start, time_t end)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>read_hr</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>aa5e9651b7557a0bdec77456faa7b73be</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>read_sum_today</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a78f21309c4be5fcdb65ba548b2024d0c</anchor>
      <arglist>(HealthMetric metric, int fallback)</arglist>
    </member>
    <member kind="function">
      <type>HealthMinuteData *</type>
      <name>health_scratch_take</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gac028dda967096a1c36f3deff186a846c</anchor>
      <arglist>(int records)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_walk_minute_log</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf18cc0c1c6259577a616c734457c2f40</anchor>
      <arglist>(const struct tm *local, int first_hour, int end_hour, time_t until, MinuteRecordFn each, void *context)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>refresh_hr</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a1198d2e95d57cb493cbfcf02ca2c498a</anchor>
      <arglist>(bool from_event)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>refresh_activity</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>ad11a87cd6fe81b62297e02012fd47e6d</anchor>
      <arglist>(bool force)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>state_sum</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a00147e6b69266575007151b658718ee9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>notify_if_moved</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a1cf17fd9b8be04e83da4326f31779975</anchor>
      <arglist>(uint32_t before)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_health_event</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a9db8db45c6d49c4ea12cd407be92143c</anchor>
      <arglist>(HealthEventType event, void *context)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>cadence_poll</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>ac219f20bf18466869ec6ecc7820e97a6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3d23a155e70dad9fd2ac23f2ec39775c</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_set_shown</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa0d15ab952136aaeb59b50e949dd7bbf</anchor>
      <arglist>(uint8_t shown)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_redraw</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga91ad7f45647093a68eb19f67e6605c26</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0e1f4e480b7ae883e73cc7270bbf7ffc</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_set_hrv</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga09f88fad247897a26da351bbd520e94b</anchor>
      <arglist>(HrvConfig hrv)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadb98993f8a5d2ea3ac0b99effab8b393</anchor>
      <arglist>(HealthConfig cfg, const HealthSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_hr</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaebe919776f17167171641aeae6310796</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_steps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga38cd6bed400162ebab1a2284484c4445</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_calories</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabe7efc42c8679e55ecb7804fb17895ec</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_sleep_min</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaae218db51d5633570091919ba1e07ab4</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_active_min</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga1712c5d7441e81d5b804d19e112bdb3c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_distance_m</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga82d8e5fff446bf3a7e20228c8cb49df9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_hrv_ms</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga46bf291eab60978c19fcd948808a0196</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_store_hrv_measuring</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga847895390fe76e993bc34ea4f2202a59</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_store_hrv_recent</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4acc41f26f8a766529d223582a98cf01</anchor>
      <arglist>(int back, HrvBurst *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_store_hrv_live</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga651a1038499ef99c95416e64e71242d5</anchor>
      <arglist>(int *score, int *steps, int *held_sec)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_store_hrv_still_mg</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga27882c04c06b01103dabf8fdc8069a61</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_store_hrv_walk_steps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3e2d5278051f5cb8fc972614b3b6054f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_store_hrv_settle_gaps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2d8d7e527bf6f1348312fe2079772ce6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const HrvLog *</type>
      <name>health_store_hrv_log</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4ae6d44d0ab68b09306d57bae82eae77</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_hrv_shown</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabd07da3d438a88744923b2abba570948</anchor>
      <arglist>(HrvCount count, char *after, size_t n)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static struct @341244052024166035161306331212041200054146255225</type>
      <name>s_state</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a864af5e865991c4e111dc08d165206ea</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static void(*)</type>
      <name>s_cb</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a0d75601f9ac1a6725c17065d338a664a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_live</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a86591675781beec649ac9e8db3485c4f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const HealthPart *</type>
      <name>s_parts</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a2df5ab1454cc36e44a2fb0ac05c77164</anchor>
      <arglist>[HEALTH_PART_COUNT]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_shown</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a2dffa7ddd45e0d742068645554b0257b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const uint8_t</type>
      <name>s_part_shown</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a0dbb82c262992e00a9b0119fdbd54c8b</anchor>
      <arglist>[HEALTH_PART_COUNT]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_sleep</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a60233dc911b0cddbb4943118bdcd6a49</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_active</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a95c0d4852541c54e2e54f73d03906258</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_calories</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a1298cf249bbdfafe80e35ecbf562df8f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_distance</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a09c973a046d205986bf3f25f8cdf198e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_sleep</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a60233dc911b0cddbb4943118bdcd6a49</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_active</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a95c0d4852541c54e2e54f73d03906258</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_calories</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a1298cf249bbdfafe80e35ecbf562df8f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_distance</name>
      <anchorfile>health__store_8c.html</anchorfile>
      <anchor>a09c973a046d205986bf3f25f8cdf198e</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>health_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>health__store_8h.html</filename>
    <includes id="hrv__motion_8h" name="hrv_motion.h" local="yes" import="no" module="no" objc="no">health/hrv_motion.h</includes>
    <includes id="hrv__log_8h" name="hrv_log.h" local="yes" import="no" module="no" objc="no">health/hrv_log.h</includes>
    <includes id="hrv__choices_8h" name="hrv_choices.h" local="yes" import="no" module="no" objc="no">health/hrv_choices.h</includes>
    <includes id="hr__day_8h" name="hr_day.h" local="yes" import="no" module="no" objc="no">health/hr_day.h</includes>
    <class kind="struct">HealthPart</class>
    <class kind="struct">HealthConfig</class>
    <class kind="struct">HealthSeed</class>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_HR_SENSOR</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0736746982e40115c0c7a4185694247d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_HRV_BUILT</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabaab0935c09eb64241a94e5b15c15bdc</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_HR_HISTORY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf58a7b0cae4bb710b1c4834cd90df0ba</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_STEP_HISTORY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf48ed118c83053074b953aa994ace230</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_HR_DAY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5f959c79f659728bb1df249db66cefaf</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>struct HealthPart</type>
      <name>HealthPart</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga23f35f535d443dacbf52ac58dde0b22c</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>struct HealthConfig</type>
      <name>HealthConfig</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga70156b27716f66602b46ccb5449a0e84</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>struct HealthSeed</type>
      <name>HealthSeed</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gae837bb856deb22a451dd505b6c72e844</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>HealthShown</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab0d3ba0dbed5acd44b6976a4bbe3b1f2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HEALTH_SHOWS_HEART_RATE</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ggab0d3ba0dbed5acd44b6976a4bbe3b1f2a6daf9216188ec237ec07cb74859e48b5</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HEALTH_SHOWS_HR_HISTORY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ggab0d3ba0dbed5acd44b6976a4bbe3b1f2a5cb638cd3e8d98dcc9aa616a7bf714d5</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HEALTH_SHOWS_STEP_HISTORY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ggab0d3ba0dbed5acd44b6976a4bbe3b1f2a973b7fa6edfe36dbd13295ce44a67949</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HEALTH_SHOWS_HR_DAY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ggab0d3ba0dbed5acd44b6976a4bbe3b1f2ab38edd30126937ae603421f0df486932</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HEALTH_SHOWS_ALL</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ggab0d3ba0dbed5acd44b6976a4bbe3b1f2ab4656a2da84f7ae907f43d92d92bf4bb</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadb98993f8a5d2ea3ac0b99effab8b393</anchor>
      <arglist>(HealthConfig cfg, const HealthSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3d23a155e70dad9fd2ac23f2ec39775c</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_set_shown</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa0d15ab952136aaeb59b50e949dd7bbf</anchor>
      <arglist>(uint8_t shown)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0e1f4e480b7ae883e73cc7270bbf7ffc</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_set_hrv</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga09f88fad247897a26da351bbd520e94b</anchor>
      <arglist>(HrvConfig hrv)</arglist>
    </member>
    <member kind="function">
      <type>const uint8_t *</type>
      <name>health_store_hr_history</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab42f7ec6f1b3c4b0403d76027e1a856e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const HrDay *</type>
      <name>health_store_hr_day</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa83227ebe779ce764a7ce57df3311f77</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const uint16_t *</type>
      <name>health_store_step_hourly</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga34ce959b4e7f9802230c7e1319b3bf28</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_step_hours</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga7f6eb32c1ad9a2a9ffa41d13dc507204</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_hr</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaebe919776f17167171641aeae6310796</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_steps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga38cd6bed400162ebab1a2284484c4445</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_calories</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabe7efc42c8679e55ecb7804fb17895ec</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_sleep_min</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaae218db51d5633570091919ba1e07ab4</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_active_min</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga1712c5d7441e81d5b804d19e112bdb3c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_distance_m</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga82d8e5fff446bf3a7e20228c8cb49df9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_hrv_ms</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga46bf291eab60978c19fcd948808a0196</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_store_hrv_measuring</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga847895390fe76e993bc34ea4f2202a59</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const HrvLog *</type>
      <name>health_store_hrv_log</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4ae6d44d0ab68b09306d57bae82eae77</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_hrv_shown</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabd07da3d438a88744923b2abba570948</anchor>
      <arglist>(HrvCount count, char *after, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_store_hrv_recent</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4acc41f26f8a766529d223582a98cf01</anchor>
      <arglist>(int back, HrvBurst *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_store_hrv_live</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga651a1038499ef99c95416e64e71242d5</anchor>
      <arglist>(int *score, int *steps, int *held_sec)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_store_hrv_still_mg</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga27882c04c06b01103dabf8fdc8069a61</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_store_hrv_walk_steps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3e2d5278051f5cb8fc972614b3b6054f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_store_hrv_settle_gaps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2d8d7e527bf6f1348312fe2079772ce6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart</type>
      <name>health_part_hr_history</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab3c6bccf52afd82d7b55d77836e6ae39</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart</type>
      <name>health_part_step_history</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga81bcfdc1cea1875ac0c3a5140dc8d80d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart</type>
      <name>health_part_hr_day</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga41c920e1c1687197b86fcae1bd17c5aa</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>health_store_parts.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>health__store__parts_8h.html</filename>
    <includes id="time__store_8h" name="time_store.h" local="yes" import="no" module="no" objc="no">io/stores/time_store.h</includes>
    <member kind="typedef">
      <type>void(*)</type>
      <name>MinuteRecordFn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga67ca3e59cfbc387a8cc491a82a19a3a5</anchor>
      <arglist>(int hour, const HealthMinuteData *record, void *context)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_redraw</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga91ad7f45647093a68eb19f67e6605c26</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_metric_available</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab3d46e137f1e65f3e36baf89f1557b87</anchor>
      <arglist>(HealthMetric metric, time_t start, time_t end)</arglist>
    </member>
    <member kind="function">
      <type>HealthMinuteData *</type>
      <name>health_scratch_take</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gac028dda967096a1c36f3deff186a846c</anchor>
      <arglist>(int records)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_walk_minute_log</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf18cc0c1c6259577a616c734457c2f40</anchor>
      <arglist>(const struct tm *local, int first_hour, int end_hour, time_t until, MinuteRecordFn each, void *context)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>location_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>location__store_8c.html</filename>
    <includes id="location__store_8h" name="location_store.h" local="yes" import="no" module="no" objc="no">io/stores/location_store.h</includes>
    <includes id="store__persist_8h" name="store_persist.h" local="yes" import="no" module="no" objc="no">io/stores/store_persist.h</includes>
    <includes id="appmessage__stores_8h" name="appmessage_stores.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_stores.h</includes>
    <includes id="coords_8h" name="coords.h" local="yes" import="no" module="no" objc="no">wire/coords.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <class kind="struct">[struct].s_state</class>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>persist_save</name>
      <anchorfile>location__store_8c.html</anchorfile>
      <anchor>a7929b94f95a6b9dba4c3af1f4ee2acd2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>copy_pair</name>
      <anchorfile>location__store_8c.html</anchorfile>
      <anchor>a7238543f70fce43dac381df674ccca7a</anchor>
      <arglist>(char *out_lat, char *out_lon, const char *lat, const char *lon)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>set</name>
      <anchorfile>location__store_8c.html</anchorfile>
      <anchor>ae105e0a25cad9f394204c3eebad894f5</anchor>
      <arglist>(const char *lat, const char *lon)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>location_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga59425f07e9de612bbcaae2dd0bcf266f</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>location_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2027df7324b501eba2a93b048974f50c</anchor>
      <arglist>(LocationConfig cfg, const LocationSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>location_store_lat</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaca52fe40f16b8699445cc2a3d3df0bf9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>location_store_lon</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga84432464d20d131431730d966053fc52</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_persist_key</name>
      <anchorfile>location__store_8c.html</anchorfile>
      <anchor>afc1e32c72630b62007536cb95f77bb07</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static struct @071205373035162224161047017043173162266213116111</type>
      <name>s_state</name>
      <anchorfile>location__store_8c.html</anchorfile>
      <anchor>ae7f03baf77e513f445e5b03585e4987e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static void(*)</type>
      <name>s_cb</name>
      <anchorfile>location__store_8c.html</anchorfile>
      <anchor>a0d75601f9ac1a6725c17065d338a664a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_saved_sum</name>
      <anchorfile>location__store_8c.html</anchorfile>
      <anchor>afd6bfed4583dc043e4cb212594733f97</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_live</name>
      <anchorfile>location__store_8c.html</anchorfile>
      <anchor>a86591675781beec649ac9e8db3485c4f</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>location_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>location__store_8h.html</filename>
    <class kind="struct">LocationConfig</class>
    <class kind="struct">LocationSeed</class>
    <member kind="function">
      <type>void</type>
      <name>location_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2027df7324b501eba2a93b048974f50c</anchor>
      <arglist>(LocationConfig cfg, const LocationSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>location_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga59425f07e9de612bbcaae2dd0bcf266f</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>location_store_lat</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaca52fe40f16b8699445cc2a3d3df0bf9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>location_store_lon</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga84432464d20d131431730d966053fc52</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>music_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>music__store_8c.html</filename>
    <includes id="music__store_8h" name="music_store.h" local="yes" import="no" module="no" objc="no">io/stores/music_store.h</includes>
    <includes id="appmessage__stores_8h" name="appmessage_stores.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_stores.h</includes>
    <includes id="appmessage__features_8h" name="appmessage_features.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_features.h</includes>
    <includes id="store__fetch_8h" name="store_fetch.h" local="yes" import="no" module="no" objc="no">io/stores/store_fetch.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <includes id="music__art_8h" name="music_art.h" local="yes" import="no" module="no" objc="no">wire/music_art.h</includes>
    <includes id="wire__gbitmap_8h" name="wire_gbitmap.h" local="yes" import="no" module="no" objc="no">ui/wire_gbitmap.h</includes>
    <includes id="music__track_8h" name="music_track.h" local="yes" import="no" module="no" objc="no">wire/music_track.h</includes>
    <member kind="function">
      <type>void</type>
      <name>music_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3b54671a652a83acb2d78e058340bf38</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>music_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad97ad3d36947dc02e52d750cbe25af50</anchor>
      <arglist>(MusicConfig cfg, const MusicSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>music_store_title</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga08e7dbd7f6e711074c87b072b80a89fa</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>music_store_artist</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gae7f812e0a0d418107f257c99733aacb2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_store_playing</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad2b234359cbfa7449cab2a1b25de11e6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_store_has_track</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad7118955d71e3c934fd9d7f87114ae5f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_store_no_plugin</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaac7e61acc9529516c7d7b342cfc211aa</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const GBitmap *</type>
      <name>music_store_artwork</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga034835a1c256e58325d4ea40da4ce6fa</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>music_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4ece2fb25928441a71f85738d46847e2</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>music_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>music__store_8h.html</filename>
    <class kind="struct">MusicConfig</class>
    <class kind="struct">MusicSeed</class>
    <member kind="function">
      <type>void</type>
      <name>music_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad97ad3d36947dc02e52d750cbe25af50</anchor>
      <arglist>(MusicConfig cfg, const MusicSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>music_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3b54671a652a83acb2d78e058340bf38</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>music_store_title</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga08e7dbd7f6e711074c87b072b80a89fa</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>music_store_artist</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gae7f812e0a0d418107f257c99733aacb2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_store_playing</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad2b234359cbfa7449cab2a1b25de11e6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_store_has_track</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad7118955d71e3c934fd9d7f87114ae5f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const GBitmap *</type>
      <name>music_store_artwork</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga034835a1c256e58325d4ea40da4ce6fa</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>music_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4ece2fb25928441a71f85738d46847e2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_store_no_plugin</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaac7e61acc9529516c7d7b342cfc211aa</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>phone_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>phone__store_8c.html</filename>
    <includes id="phone__store_8h" name="phone_store.h" local="yes" import="no" module="no" objc="no">io/stores/phone_store.h</includes>
    <includes id="appmessage__stores_8h" name="appmessage_stores.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_stores.h</includes>
    <includes id="appmessage__features_8h" name="appmessage_features.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_features.h</includes>
    <includes id="store__fetch_8h" name="store_fetch.h" local="yes" import="no" module="no" objc="no">io/stores/store_fetch.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <member kind="function">
      <type>void</type>
      <name>phone_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9782ad57861fed3323134ef011ea1826</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>phone_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadd2ca01419697d7f37ae4fe64ac8efb7</anchor>
      <arglist>(PhoneConfig cfg, const PhoneSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>phone_store_battery</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga939563949a26e3d5c4a9d3990e60d518</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>phone_store_no_plugin</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga21a92fab0b359a3cde171f06177da305</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>phone_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>phone__store_8h.html</filename>
    <includes id="phone__level_8h" name="phone_level.h" local="yes" import="no" module="no" objc="no">wire/phone_level.h</includes>
    <class kind="struct">PhoneConfig</class>
    <class kind="struct">PhoneSeed</class>
    <member kind="function">
      <type>void</type>
      <name>phone_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadd2ca01419697d7f37ae4fe64ac8efb7</anchor>
      <arglist>(PhoneConfig cfg, const PhoneSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>phone_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9782ad57861fed3323134ef011ea1826</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>phone_store_battery</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga939563949a26e3d5c4a9d3990e60d518</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>phone_store_no_plugin</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga21a92fab0b359a3cde171f06177da305</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>quote_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>quote__store_8c.html</filename>
    <includes id="quote__store_8h" name="quote_store.h" local="yes" import="no" module="no" objc="no">io/stores/quote_store.h</includes>
    <includes id="store__persist_8h" name="store_persist.h" local="yes" import="no" module="no" objc="no">io/stores/store_persist.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>QUOTE_CENTS_PLACES</name>
      <anchorfile>quote__store_8c.html</anchorfile>
      <anchor>a2c9d5d1d016992a6611099ef8f8310c2</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>save_quotes</name>
      <anchorfile>quote__store_8c.html</anchorfile>
      <anchor>ad3fbd1ca3a2423499bbe3f457bc146b5</anchor>
      <arglist>(QuoteStore *store)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>restore_quotes</name>
      <anchorfile>quote__store_8c.html</anchorfile>
      <anchor>a2ea1af86e761b6c2359adc6e1099533a</anchor>
      <arglist>(QuoteStore *store)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gada43b1823f5880bdeef3e6dc0f5232e2</anchor>
      <arglist>(QuoteStore *store, const QuoteKind *kind, int poll_min, bool live, uint32_t persist_key, bool seeded, const StockStrip *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_take</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gafad8b8616124093c6825c181935789b0</anchor>
      <arglist>(QuoteStore *store, const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_turn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga649354d71f520e9ac47908f73e8ff598</anchor>
      <arglist>(QuoteStore *store)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_on_link</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0dfaafdc7dae1c718244b83f8ad28dd3</anchor>
      <arglist>(QuoteStore *store)</arglist>
    </member>
    <member kind="function">
      <type>const StockSlot *</type>
      <name>quote_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa537c6081398195e79baa524de8d5c75</anchor>
      <arglist>(const QuoteStore *store, uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>quote_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gacaa1442832bf7b7fa8e0cb18074dd677</anchor>
      <arglist>(const QuoteStore *store)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>quote_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>quote__store_8h.html</filename>
    <includes id="store__fetch_8h" name="store_fetch.h" local="yes" import="no" module="no" objc="no">io/stores/store_fetch.h</includes>
    <includes id="stock__wire_8h" name="stock_wire.h" local="yes" import="no" module="no" objc="no">wire/stock_wire.h</includes>
    <class kind="struct">QuoteKind</class>
    <class kind="struct">QuoteBlob</class>
    <class kind="struct">QuoteStore</class>
    <member kind="function">
      <type>void</type>
      <name>quote_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gada43b1823f5880bdeef3e6dc0f5232e2</anchor>
      <arglist>(QuoteStore *store, const QuoteKind *kind, int poll_min, bool live, uint32_t persist_key, bool seeded, const StockStrip *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_take</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gafad8b8616124093c6825c181935789b0</anchor>
      <arglist>(QuoteStore *store, const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_turn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga649354d71f520e9ac47908f73e8ff598</anchor>
      <arglist>(QuoteStore *store)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_on_link</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0dfaafdc7dae1c718244b83f8ad28dd3</anchor>
      <arglist>(QuoteStore *store)</arglist>
    </member>
    <member kind="function">
      <type>const StockSlot *</type>
      <name>quote_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa537c6081398195e79baa524de8d5c75</anchor>
      <arglist>(const QuoteStore *store, uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>quote_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gacaa1442832bf7b7fa8e0cb18074dd677</anchor>
      <arglist>(const QuoteStore *store)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readings_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>readings__store_8c.html</filename>
    <includes id="readings__store_8h" name="readings_store.h" local="yes" import="no" module="no" objc="no">io/stores/readings_store.h</includes>
    <includes id="appmessage__stores_8h" name="appmessage_stores.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_stores.h</includes>
    <includes id="appmessage__features_8h" name="appmessage_features.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_features.h</includes>
    <includes id="store__fetch_8h" name="store_fetch.h" local="yes" import="no" module="no" objc="no">io/stores/store_fetch.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <includes id="wire__gbitmap_8h" name="wire_gbitmap.h" local="yes" import="no" module="no" objc="no">ui/wire_gbitmap.h</includes>
    <member kind="function">
      <type>void</type>
      <name>readings_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga34e220c929a032474c6e1ec7051400c2</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga21215ff1d7d68406df0778640c7bcafc</anchor>
      <arglist>(ReadingsConfig cfg, const ReadingsSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_store_reconfigure</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga20eab6edb37f68bf0347ff773ad27f8d</anchor>
      <arglist>(ReadingsConfig cfg)</arglist>
    </member>
    <member kind="function">
      <type>const ReadingSlot *</type>
      <name>readings_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa591c2c15cfcc4b3830973532fd80eac</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>readings_slot_note</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3b301afe75b5baadeebe28e78457e932</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>const GBitmap *</type>
      <name>readings_store_icon</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab4e3c59a1ea9ff8d189307b8f38be322</anchor>
      <arglist>(uint8_t index, bool *tint)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga55da60c3bb93d24df04d27dcd4f0578e</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readings_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>readings__store_8h.html</filename>
    <includes id="appmessage__features_8h" name="appmessage_features.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_features.h</includes>
    <includes id="readings__wire_8h" name="readings_wire.h" local="yes" import="no" module="no" objc="no">wire/readings_wire.h</includes>
    <class kind="struct">ReadingsConfig</class>
    <class kind="struct">ReadingsSeed</class>
    <member kind="function">
      <type>void</type>
      <name>readings_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga21215ff1d7d68406df0778640c7bcafc</anchor>
      <arglist>(ReadingsConfig cfg, const ReadingsSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_store_reconfigure</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga20eab6edb37f68bf0347ff773ad27f8d</anchor>
      <arglist>(ReadingsConfig cfg)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga34e220c929a032474c6e1ec7051400c2</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const ReadingSlot *</type>
      <name>readings_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa591c2c15cfcc4b3830973532fd80eac</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>readings_slot_note</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3b301afe75b5baadeebe28e78457e932</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>const GBitmap *</type>
      <name>readings_store_icon</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab4e3c59a1ea9ff8d189307b8f38be322</anchor>
      <arglist>(uint8_t index, bool *tint)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga55da60c3bb93d24df04d27dcd4f0578e</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>stock_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>stock__store_8c.html</filename>
    <includes id="stock__store_8h" name="stock_store.h" local="yes" import="no" module="no" objc="no">io/stores/stock_store.h</includes>
    <includes id="appmessage__stores_8h" name="appmessage_stores.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_stores.h</includes>
    <includes id="appmessage__features_8h" name="appmessage_features.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_features.h</includes>
    <includes id="quote__store_8h" name="quote_store.h" local="yes" import="no" module="no" objc="no">io/stores/quote_store.h</includes>
    <includes id="store__cadence_8h" name="store_cadence.h" local="yes" import="no" module="no" objc="no">io/stores/store_cadence.h</includes>
    <includes id="store__persist_8h" name="store_persist.h" local="yes" import="no" module="no" objc="no">io/stores/store_persist.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>STOCK_FIRST_POLL_MS</name>
      <anchorfile>stock__store_8c.html</anchorfile>
      <anchor>add7b6eb41b69d99664bcf9d324a8019d</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_stock_strip</name>
      <anchorfile>stock__store_8c.html</anchorfile>
      <anchor>a611ee6200dc6d16566d4f9039f03ded9</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>cadence_poll</name>
      <anchorfile>stock__store_8c.html</anchorfile>
      <anchor>ac219f20bf18466869ec6ecc7820e97a6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>stock_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga286d1850c71a9b7e3e62be5b92ea916a</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>stock_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaec0631f8c075d9a6c76e2f6f386f3970</anchor>
      <arglist>(StockConfig cfg, const StockSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>const StockStrip *</type>
      <name>stock_store_strip</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4b56f050715401cfdd8a57bd1063cbe7</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const StockSlot *</type>
      <name>stock_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga44242789115b6e0615358ddc114a24dc</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>stock_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5074e747148193546c869652ea01584d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const QuoteKind</type>
      <name>STOCK_KIND</name>
      <anchorfile>stock__store_8c.html</anchorfile>
      <anchor>a81ce6deb897c680b87c55c44c0f697d5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static QuoteStore</type>
      <name>s_store</name>
      <anchorfile>stock__store_8c.html</anchorfile>
      <anchor>ac978019f05f68452a934ff09ee9a728b</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>stock_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>stock__store_8h.html</filename>
    <includes id="stock__wire_8h" name="stock_wire.h" local="yes" import="no" module="no" objc="no">wire/stock_wire.h</includes>
    <class kind="struct">StockConfig</class>
    <class kind="struct">StockSeed</class>
    <member kind="function">
      <type>void</type>
      <name>stock_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaec0631f8c075d9a6c76e2f6f386f3970</anchor>
      <arglist>(StockConfig cfg, const StockSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>stock_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga286d1850c71a9b7e3e62be5b92ea916a</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const StockStrip *</type>
      <name>stock_store_strip</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4b56f050715401cfdd8a57bd1063cbe7</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const StockSlot *</type>
      <name>stock_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga44242789115b6e0615358ddc114a24dc</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>stock_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5074e747148193546c869652ea01584d</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>store_cadence.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>store__cadence_8c.html</filename>
    <includes id="store__cadence_8h" name="store_cadence.h" local="yes" import="no" module="no" objc="no">io/stores/store_cadence.h</includes>
    <includes id="callback__list_8h" name="callback_list.h" local="yes" import="no" module="no" objc="no">io/callback_list.h</includes>
    <includes id="log_8h" name="log.h" local="yes" import="no" module="no" objc="no">system/log.h</includes>
    <member kind="function">
      <type>void</type>
      <name>store_cadence_register</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadc0f8176e42cbe69fd30b1a363ca4794</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_cadence_fire</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga10c78a131269bea0afd102549a41083c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static CallbackListFn</type>
      <name>s_entries</name>
      <anchorfile>store__cadence_8c.html</anchorfile>
      <anchor>a12aea18762db9ee08cbf3a1741e2b9a7</anchor>
      <arglist>[STORE_CADENCE_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static CallbackList</type>
      <name>s_list</name>
      <anchorfile>store__cadence_8c.html</anchorfile>
      <anchor>a34430e955454940bcf64454c4c01dfc4</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>store_cadence.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>store__cadence_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>STORE_CADENCE_MAX</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga60f6d598b8ff59f299aa4ded2e48b695</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_cadence_register</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadc0f8176e42cbe69fd30b1a363ca4794</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_cadence_fire</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga10c78a131269bea0afd102549a41083c</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>store_fetch.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>store__fetch_8c.html</filename>
    <includes id="store__fetch_8h" name="store_fetch.h" local="yes" import="no" module="no" objc="no">io/stores/store_fetch.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>fetch_fire</name>
      <anchorfile>store__fetch_8c.html</anchorfile>
      <anchor>af8bc258ccfa63dd8d7a8d372326b696e</anchor>
      <arglist>(void *data)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_stop</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga01742f5fe91b9b4c089f9540e5c6a10f</anchor>
      <arglist>(StoreFetch *fetch)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_arm</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad33c4412c02b7068286958a4ff9d39c0</anchor>
      <arglist>(StoreFetch *fetch)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_turn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gae24dbc83a69a2c585fc08c07f2d27091</anchor>
      <arglist>(StoreFetch *fetch, time_t now)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_on_link</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga48da19573724dbed49fc5c04f7508bb0</anchor>
      <arglist>(StoreFetch *fetch, int age_s)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_start</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab0e39f35c438d27685e759973a271790</anchor>
      <arglist>(StoreFetch *fetch, int poll_min, bool live, time_t now)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>store_fetch.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>store__fetch_8h.html</filename>
    <includes id="store__poll_8h" name="store_poll.h" local="yes" import="no" module="no" objc="no">io/stores/store_poll.h</includes>
    <class kind="struct">StoreFetch</class>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_stop</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga01742f5fe91b9b4c089f9540e5c6a10f</anchor>
      <arglist>(StoreFetch *fetch)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_arm</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad33c4412c02b7068286958a4ff9d39c0</anchor>
      <arglist>(StoreFetch *fetch)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_turn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gae24dbc83a69a2c585fc08c07f2d27091</anchor>
      <arglist>(StoreFetch *fetch, time_t now)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_on_link</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga48da19573724dbed49fc5c04f7508bb0</anchor>
      <arglist>(StoreFetch *fetch, int age_s)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_start</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab0e39f35c438d27685e759973a271790</anchor>
      <arglist>(StoreFetch *fetch, int poll_min, bool live, time_t now)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>store_persist.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>store__persist_8c.html</filename>
    <includes id="store__persist_8h" name="store_persist.h" local="yes" import="no" module="no" objc="no">io/stores/store_persist.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>store_save_changed</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga26072e6c901d3d7455c93261276e6922</anchor>
      <arglist>(uint32_t key, void *state, size_t size, size_t reading_size, uint8_t tag, uint32_t *saved_sum)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_restore_reading</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gacfb278bcfc9c6dbc28c5728a3b68e277</anchor>
      <arglist>(uint32_t key, void *state, size_t size, size_t reading_size, uint8_t tag, uint32_t *saved_sum)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>store_persist.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>store__persist_8h.html</filename>
    <includes id="store__sum_8h" name="store_sum.h" local="yes" import="no" module="no" objc="no">io/stores/store_sum.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_WEATHER</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf7f92da5799b3fc95c172f84287e6867</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_STOCK</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5b35a6941ad6bb200a944b38ae9fa676</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_CALENDAR</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga71057ac435b7b29a882b011053659d86</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_HEALTH</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga31737569cb65fc760932f244727a568d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_LOCATION</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa19bf75ee3cb87a3a31a97238f4dcf73</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_HRV</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5dd549de392b92225c04280a50970e14</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_CRYPTO</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga8b7fa2a916cd41d64d59a8d8ed8f6a90</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>store_restore</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga286178630dd827b7d2e677742541e280</anchor>
      <arglist>(uint32_t key, void *state, size_t size, uint8_t tag)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>store_save</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga814b2c13673684e3684ff4ed7beec6eb</anchor>
      <arglist>(uint32_t key, void *state, size_t size, uint8_t tag)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_save_changed</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga26072e6c901d3d7455c93261276e6922</anchor>
      <arglist>(uint32_t key, void *state, size_t size, size_t reading_size, uint8_t tag, uint32_t *saved_sum)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_restore_reading</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gacfb278bcfc9c6dbc28c5728a3b68e277</anchor>
      <arglist>(uint32_t key, void *state, size_t size, size_t reading_size, uint8_t tag, uint32_t *saved_sum)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_WEATHER</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf7f92da5799b3fc95c172f84287e6867</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_STOCK</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5b35a6941ad6bb200a944b38ae9fa676</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_CALENDAR</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga71057ac435b7b29a882b011053659d86</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_HEALTH</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga31737569cb65fc760932f244727a568d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_LOCATION</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa19bf75ee3cb87a3a31a97238f4dcf73</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_HRV</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5dd549de392b92225c04280a50970e14</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_CRYPTO</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga8b7fa2a916cd41d64d59a8d8ed8f6a90</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>store_poll.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>store__poll_8c.html</filename>
    <includes id="store__poll_8h" name="store_poll.h" local="yes" import="no" module="no" objc="no">io/stores/store_poll.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>store_poll_start</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9d6ab580b20298f18c6243bcff7dbfb1</anchor>
      <arglist>(StorePoll *poll, int poll_min, bool live, time_t now)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_poll_turn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga576c21d8f643934d22918c3fb2cbeeef</anchor>
      <arglist>(StorePoll *poll, time_t now)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_poll_reconnect</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9bd6e2af60e688844a31c8f9fb4cdae2</anchor>
      <arglist>(const StorePoll *poll, int age_s)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>store_poll.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>store__poll_8h.html</filename>
    <class kind="struct">StorePoll</class>
    <member kind="function" static="yes">
      <type>static time_t</type>
      <name>store_poll_next</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaee79556bd3009dd1478b61913e5368d4</anchor>
      <arglist>(int poll_min, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>store_poll_due</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga997e6ccf70b96c79e2500b83af6e54dc</anchor>
      <arglist>(int poll_min, time_t *next, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>store_poll_reconnect_due</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga8bf76bddf8844add6cd6e7c0684b8ee0</anchor>
      <arglist>(int age_s, int poll_min)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_poll_start</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9d6ab580b20298f18c6243bcff7dbfb1</anchor>
      <arglist>(StorePoll *poll, int poll_min, bool live, time_t now)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_poll_turn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga576c21d8f643934d22918c3fb2cbeeef</anchor>
      <arglist>(StorePoll *poll, time_t now)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_poll_reconnect</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9bd6e2af60e688844a31c8f9fb4cdae2</anchor>
      <arglist>(const StorePoll *poll, int age_s)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>store_sum.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>store__sum_8c.html</filename>
    <includes id="store__sum_8h" name="store_sum.h" local="yes" import="no" module="no" objc="no">io/stores/store_sum.h</includes>
    <member kind="function">
      <type>uint32_t</type>
      <name>store_sum</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga51f7004ec5d8471cdf108a9ee46bb77b</anchor>
      <arglist>(const void *bytes, size_t size)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>store_sum.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>store__sum_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>STORE_READING_SIZE</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga50fd63663c9be7ae50341d6862e04150</anchor>
      <arglist>(state, stamp)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>store_sum</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga51f7004ec5d8471cdf108a9ee46bb77b</anchor>
      <arglist>(const void *bytes, size_t size)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>system_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>system__store_8c.html</filename>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <includes id="link__change_8h" name="link_change.h" local="yes" import="no" module="no" objc="no">io/link_change.h</includes>
    <class kind="struct">[struct].s_state</class>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>set_battery</name>
      <anchorfile>system__store_8c.html</anchorfile>
      <anchor>a15cd2f3047048f896198aad66974e8b5</anchor>
      <arglist>(int level, bool charging)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>set_bluetooth</name>
      <anchorfile>system__store_8c.html</anchorfile>
      <anchor>a0e2565513a6aae0c0c79e2b69154d35c</anchor>
      <arglist>(bool connected)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_battery</name>
      <anchorfile>system__store_8c.html</anchorfile>
      <anchor>acd10b3aaddfe22573b8e9d242eff655b</anchor>
      <arglist>(BatteryChargeState state)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_connection</name>
      <anchorfile>system__store_8c.html</anchorfile>
      <anchor>af2f59572470146f43e36b0480130d05b</anchor>
      <arglist>(bool connected)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa56e12f48eddf86b1533059128765d2e</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga98c417e24d8488baa2bb33e39155a3e7</anchor>
      <arglist>(SystemConfig cfg, const SystemSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga8d12e20cd8e402fc7c7abbfcd7454f3c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>system_store_battery</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0a7b3e80e633a5f021929a1f3751260f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>system_store_charging</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga93e1005fb36a193016d69e406ef58f16</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>system_store_bluetooth</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2ebbd6eb46dfd92742b55a346d164961</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>system_store_next_alarm</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga323c6c5d1989296b9618d94e94f92daa</anchor>
      <arglist>(time_t *out)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static struct @362235322165356266257300263126207006223155011222</type>
      <name>s_state</name>
      <anchorfile>system__store_8c.html</anchorfile>
      <anchor>a6ecec114912b30fcb280cd55636369b6</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_live</name>
      <anchorfile>system__store_8c.html</anchorfile>
      <anchor>a86591675781beec649ac9e8db3485c4f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static time_t</type>
      <name>s_seed_alarm</name>
      <anchorfile>system__store_8c.html</anchorfile>
      <anchor>a6c3d05d77814566ebfe0ec462c67324d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static void(*)</type>
      <name>s_cb</name>
      <anchorfile>system__store_8c.html</anchorfile>
      <anchor>a0d75601f9ac1a6725c17065d338a664a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static BtVibePolicy</type>
      <name>s_vibe</name>
      <anchorfile>system__store_8c.html</anchorfile>
      <anchor>a31b5ed7b8b45ba3b1d0ae0689ab31747</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>system_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>system__store_8h.html</filename>
    <class kind="struct">SystemConfig</class>
    <class kind="struct">SystemSeed</class>
    <member kind="define">
      <type>#define</type>
      <name>SYSTEM_STORE_LINK_LISTENERS</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga044906e8d85678918c89df0b7a7c186e</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SYSTEM_STORE_LINK_LISTENERS_MAX</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga24d96da396a63cf88dcbe38cbc7cb537</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>BtVibePolicy</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga96c4cb6d425115a65f787896786b232f</anchor>
      <arglist>(bool connected)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga98c417e24d8488baa2bb33e39155a3e7</anchor>
      <arglist>(SystemConfig cfg, const SystemSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga8d12e20cd8e402fc7c7abbfcd7454f3c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa56e12f48eddf86b1533059128765d2e</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_add_link_listener</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab6bd1a154c1b6cf453699b736e932f2e</anchor>
      <arglist>(void(*listener)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_remove_link_listener</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga6cfcac8a6dce58586e863b6ab36eb7d3</anchor>
      <arglist>(void(*listener)(void))</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>system_store_battery</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0a7b3e80e633a5f021929a1f3751260f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>system_store_charging</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga93e1005fb36a193016d69e406ef58f16</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>system_store_bluetooth</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2ebbd6eb46dfd92742b55a346d164961</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>system_store_next_alarm</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga323c6c5d1989296b9618d94e94f92daa</anchor>
      <arglist>(time_t *out)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>time_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>time__store_8c.html</filename>
    <includes id="time__store_8h" name="time_store.h" local="yes" import="no" module="no" objc="no">io/stores/time_store.h</includes>
    <includes id="store__cadence_8h" name="store_cadence.h" local="yes" import="no" module="no" objc="no">io/stores/store_cadence.h</includes>
    <includes id="units_8h" name="units.h" local="yes" import="no" module="no" objc="no">system/units/units.h</includes>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>tick_handler</name>
      <anchorfile>time__store_8c.html</anchorfile>
      <anchor>a693304ffdfb2fb3a8f990f8f6bab9f45</anchor>
      <arglist>(struct tm *tick_time, TimeUnits units_changed)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>set</name>
      <anchorfile>time__store_8c.html</anchorfile>
      <anchor>af5ca081d291a55bf66553c888a21abf4</anchor>
      <arglist>(const struct tm *t)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>beats_fire</name>
      <anchorfile>time__store_8c.html</anchorfile>
      <anchor>a760d605d56d3d2830e7356ad248400b2</anchor>
      <arglist>(void *data)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>set_tickers</name>
      <anchorfile>time__store_8c.html</anchorfile>
      <anchor>a3cd310ee12221d175e49bacd3819b6d1</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>time_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga03d7e9b1823247fa9d5a6ead85797571</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>time_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga000282fef3aa31a69a8038abb49fa576</anchor>
      <arglist>(TimeConfig cfg, const struct tm *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>time_store_reconfigure</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9c2eacc43d552852d63185bd4ca16379</anchor>
      <arglist>(TimeConfig cfg)</arglist>
    </member>
    <member kind="function">
      <type>const struct tm *</type>
      <name>time_store_tm</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadc9650a7506ac75294df48a7a8deadcd</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>time_t</type>
      <name>time_store_day_at</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga10697ddd7e865ba1ea9ec833e516ac10</anchor>
      <arglist>(const struct tm *day, int hour, int minute)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static struct tm</type>
      <name>s_tm</name>
      <anchorfile>time__store_8c.html</anchorfile>
      <anchor>ac91dab61b991b18d0b6f0632cb71a458</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static void(*)</type>
      <name>s_cb</name>
      <anchorfile>time__store_8c.html</anchorfile>
      <anchor>a0d75601f9ac1a6725c17065d338a664a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static AppTimer *</type>
      <name>s_beats_timer</name>
      <anchorfile>time__store_8c.html</anchorfile>
      <anchor>a25cfc5c232d6d20427553ac3cd954060</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static TimeConfig</type>
      <name>s_cfg</name>
      <anchorfile>time__store_8c.html</anchorfile>
      <anchor>a5ed38d916996be3c73c6622ffc54a846</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_started_live</name>
      <anchorfile>time__store_8c.html</anchorfile>
      <anchor>a6e2284b49afe24146fe3b58cce5128c9</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>time_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>time__store_8h.html</filename>
    <includes id="time__config_8h" name="time_config.h" local="yes" import="no" module="no" objc="no">clock/time_config.h</includes>
    <member kind="function">
      <type>void</type>
      <name>time_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga000282fef3aa31a69a8038abb49fa576</anchor>
      <arglist>(TimeConfig cfg, const struct tm *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>time_store_reconfigure</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9c2eacc43d552852d63185bd4ca16379</anchor>
      <arglist>(TimeConfig cfg)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>time_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga03d7e9b1823247fa9d5a6ead85797571</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const struct tm *</type>
      <name>time_store_tm</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadc9650a7506ac75294df48a7a8deadcd</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>time_t</type>
      <name>time_store_day_at</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga10697ddd7e865ba1ea9ec833e516ac10</anchor>
      <arglist>(const struct tm *day, int hour, int minute)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>weather_store.c</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>weather__store_8c.html</filename>
    <includes id="weather__store_8h" name="weather_store.h" local="yes" import="no" module="no" objc="no">io/stores/weather_store.h</includes>
    <includes id="appmessage__stores_8h" name="appmessage_stores.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_stores.h</includes>
    <includes id="store__cadence_8h" name="store_cadence.h" local="yes" import="no" module="no" objc="no">io/stores/store_cadence.h</includes>
    <includes id="store__persist_8h" name="store_persist.h" local="yes" import="no" module="no" objc="no">io/stores/store_persist.h</includes>
    <includes id="store__fetch_8h" name="store_fetch.h" local="yes" import="no" module="no" objc="no">io/stores/store_fetch.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <includes id="forecast__age_8h" name="forecast_age.h" local="yes" import="no" module="no" objc="no">weather/forecast_age.h</includes>
    <includes id="weather__reading_8h" name="weather_reading.h" local="yes" import="no" module="no" objc="no">weather/weather_reading.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_FIRST_POLL_MS</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a095baca2ac96275e14cbde3495f43b73</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_BOOT_RETRY_MS</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>aff467cb3eccd97fac6e8e0eb3dfb4ba7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_BOOT_RETRIES</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a3e000c92d82e89bbcb703377923e50fa</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>reset_state</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a9fbef29f6a0a976770a3055c37a35d95</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>mark_dirty</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a38798b6392bd528fd20169e49b63ff36</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>persist_flush</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a91a226520846cd505005169ca4f9d754</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>inbox_done</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a9733ae28f8c21e9ec18ae4251141d96b</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>apply_seed</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>aa5bb619dd308587c2ec6444250ee6ab1</anchor>
      <arglist>(const WeatherSeed *seed)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_weather</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>af5f33238881e8b25ccd2445b79ccb95a</anchor>
      <arglist>(const WeatherMessage *msg)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_unit_changed</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>ab270d4f87c98123387d5599b915429b3</anchor>
      <arglist>(bool fahrenheit)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>boot_fire</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a57f5cd13bc80a504451172b29ed6e7de</anchor>
      <arglist>(void *data)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>cadence_poll</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>ac219f20bf18466869ec6ecc7820e97a6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_link</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a5446f3b1dc816160ec26d98e2b69785f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga40fd78d1cab03532c37b131b1c2a9111</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga49a92d34f22c2bb81f54084b02215709</anchor>
      <arglist>(WeatherConfig cfg, const WeatherSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_temp</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2cd48126740a404ee6893890c5abf288</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>forecast_today</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a6338097c3aa566509557080e498f23a1</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>weather_store_cond</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2b52199ca0e311c968b7f831305acd62</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>weather_store_cond_label</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad57eba8aa9a6f59644fedafcac7a3bab</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_humidity</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaec0de378ffe3adbadab18b877c3e214c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_wind_kmh</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga06fe793fd4c59b655856f6f1454e66a1</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>weather_store_wind_dir</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga21865e60abf090e923d95f74e4e5e3b2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_sunrise</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadcce3fc2dbdf6a3ccd751a70ef171adf</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_sunset</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga613a6718a67c620b3c4623cbbfc3d84e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_uv</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga839bf5c5187f067697de69f79f025b3f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_temp_max</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9521fad2bb38f644e02c9c3ac8547d4b</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_temp_min</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3ad694d30ad387bd9a9c1db451cc9c2d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_precip_chance</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga04d4ed2abc57cd51459c6913b2d77e1d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_feels_like</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga06cf30734c71d28b90e5b660ee75bc9d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_pressure</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gac167df267d9204941ae5ef9541074edc</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_dew_point</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4780ec893b0d2cb94e17ab85c78e377d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const WeatherHourly *</type>
      <name>weather_store_forecast_hourly</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaba5bc2a406811b7f6d4b6df181f620d7</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const WeatherDaily *</type>
      <name>weather_store_forecast_daily</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0610dff5f72df6fa9f4312a73e6d96de</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga7856768b2bde2cf55422b2c3b5ea3b4e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static WeatherState</type>
      <name>s_state</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a2a3db4bc36fd168193b20a09c608c773</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static void(*)</type>
      <name>s_cb</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a0d75601f9ac1a6725c17065d338a664a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static int</type>
      <name>s_boot_retries</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a3e8ceb6edd19c82d11e2d15c671924f4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static StoreFetch</type>
      <name>s_fetch</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>af962c600172c1bf7e33a007776cba2ab</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_persist_key</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>afc1e32c72630b62007536cb95f77bb07</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_dirty</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>ae8a3c3beea14ff8ceadf605953c6ee61</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_changed</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a2e6dcdd2124edeff7e300cf6de89bcda</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_heard</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a4cf02b128b4097de9a6c85cd0ded8adc</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_saved_sum</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>afd6bfed4583dc043e4cb212594733f97</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_BOOT_RETRY_MS</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>aff467cb3eccd97fac6e8e0eb3dfb4ba7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_BOOT_RETRIES</name>
      <anchorfile>weather__store_8c.html</anchorfile>
      <anchor>a3e000c92d82e89bbcb703377923e50fa</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>weather_store.h</name>
    <path>src/c/pebble/io/stores/</path>
    <filename>weather__store_8h.html</filename>
    <includes id="weather__wire_8h" name="weather_wire.h" local="yes" import="no" module="no" objc="no">wire/weather_wire.h</includes>
    <class kind="struct">WeatherConfig</class>
    <class kind="struct">WeatherSeed</class>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_SEED_EMPTY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gae0d84f2727ec304e5376009e5f7dcd18</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga49a92d34f22c2bb81f54084b02215709</anchor>
      <arglist>(WeatherConfig cfg, const WeatherSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga40fd78d1cab03532c37b131b1c2a9111</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_temp</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2cd48126740a404ee6893890c5abf288</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>weather_store_cond</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2b52199ca0e311c968b7f831305acd62</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>weather_store_cond_label</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad57eba8aa9a6f59644fedafcac7a3bab</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_humidity</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaec0de378ffe3adbadab18b877c3e214c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_wind_kmh</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga06fe793fd4c59b655856f6f1454e66a1</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>weather_store_wind_dir</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga21865e60abf090e923d95f74e4e5e3b2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_sunrise</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadcce3fc2dbdf6a3ccd751a70ef171adf</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_sunset</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga613a6718a67c620b3c4623cbbfc3d84e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_feels_like</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga06cf30734c71d28b90e5b660ee75bc9d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_pressure</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gac167df267d9204941ae5ef9541074edc</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_dew_point</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4780ec893b0d2cb94e17ab85c78e377d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_uv</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga839bf5c5187f067697de69f79f025b3f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_temp_max</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9521fad2bb38f644e02c9c3ac8547d4b</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_temp_min</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3ad694d30ad387bd9a9c1db451cc9c2d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_precip_chance</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga04d4ed2abc57cd51459c6913b2d77e1d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const WeatherHourly *</type>
      <name>weather_store_forecast_hourly</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaba5bc2a406811b7f6d4b6df181f620d7</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const WeatherDaily *</type>
      <name>weather_store_forecast_daily</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0610dff5f72df6fa9f4312a73e6d96de</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga7856768b2bde2cf55422b2c3b5ea3b4e</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>tuple_read.c</name>
    <path>src/c/pebble/io/</path>
    <filename>tuple__read_8c.html</filename>
    <includes id="tuple__read_8h" name="tuple_read.h" local="yes" import="no" module="no" objc="no">io/tuple_read.h</includes>
    <includes id="wire__read_8h" name="wire_read.h" local="yes" import="no" module="no" objc="no">wire/wire_read.h</includes>
    <member kind="function">
      <type>int32_t</type>
      <name>tuple_int_or</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga2efbc3a4f1c2f061db644fae33148a15</anchor>
      <arglist>(const Tuple *tuple, int32_t fallback)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>tuple_str_or</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga86dd1adef099205e5eb8c1d52b03ce96</anchor>
      <arglist>(const Tuple *tuple, const char *fallback)</arglist>
    </member>
    <member kind="function">
      <type>int32_t</type>
      <name>tuple_number_or</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3d6f1eecd7cf908b32fe3f73a2b428a7</anchor>
      <arglist>(const Tuple *tuple, int32_t fallback)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>tuple_read.h</name>
    <path>src/c/pebble/io/</path>
    <filename>tuple__read_8h.html</filename>
    <member kind="function">
      <type>int32_t</type>
      <name>tuple_int_or</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga2efbc3a4f1c2f061db644fae33148a15</anchor>
      <arglist>(const Tuple *tuple, int32_t fallback)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>tuple_str_or</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga86dd1adef099205e5eb8c1d52b03ce96</anchor>
      <arglist>(const Tuple *tuple, const char *fallback)</arglist>
    </member>
    <member kind="function">
      <type>int32_t</type>
      <name>tuple_number_or</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3d6f1eecd7cf908b32fe3f73a2b428a7</anchor>
      <arglist>(const Tuple *tuple, int32_t fallback)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>log.h</name>
    <path>src/c/pebble/system/</path>
    <filename>log_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>LIB_LOG</name>
      <anchorfile>log_8h.html</anchorfile>
      <anchor>a984779ffdd3e10daa7f4af0b2d40c8f4</anchor>
      <arglist>(level,...)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>role_switch.c</name>
    <path>src/c/pebble/system/role/</path>
    <filename>role__switch_8c.html</filename>
    <includes id="role__switch_8h" name="role_switch.h" local="yes" import="no" module="no" objc="no">system/role/role_switch.h</includes>
    <includes id="time__store_8h" name="time_store.h" local="yes" import="no" module="no" objc="no">io/stores/time_store.h</includes>
    <includes id="weather__store_8h" name="weather_store.h" local="yes" import="no" module="no" objc="no">io/stores/weather_store.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>role_switch_sync</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga5edb45726fda3276560eafcfbbd5fdf3</anchor>
      <arglist>(const RoleSchedule *schedule, bool night_set, bool quiet_set)</arglist>
    </member>
    <member kind="function">
      <type>Role</type>
      <name>role_switch_role</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gad467aeff69d3041b59586643e8c0f317</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>role_switch_quiet_moved</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga4a9de82ac5eb60a71308e22ee629787d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static Role</type>
      <name>s_role</name>
      <anchorfile>role__switch_8c.html</anchorfile>
      <anchor>a5b8b7bc79f58a23c8325980a8956dcfd</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_quiet_on</name>
      <anchorfile>role__switch_8c.html</anchorfile>
      <anchor>aad7c2ef2dba3f89b07fd5c5fe57604ff</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_quiet_moved</name>
      <anchorfile>role__switch_8c.html</anchorfile>
      <anchor>ac285b593847c42c745548e7962726aa7</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>role_switch.h</name>
    <path>src/c/pebble/system/role/</path>
    <filename>role__switch_8h.html</filename>
    <includes id="nightsched_8h" name="nightsched.h" local="yes" import="no" module="no" objc="no">clock/nightsched.h</includes>
    <includes id="role_8h" name="role.h" local="yes" import="no" module="no" objc="no">role/role.h</includes>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <includes id="settings__catalog_8h" name="settings_catalog.h" local="yes" import="no" module="no" objc="no">system/settings/settings_catalog.h</includes>
    <class kind="struct">RoleSchedule</class>
    <member kind="define">
      <type>#define</type>
      <name>ROLE_SCHEDULE_STEPS</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gacb76d5ec5ed8b0fe47a828de78b558a4</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>ROLE_SCHEDULE_STEP_MIN</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gae96841b9a8df1b207edd1ff57ec7aff7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>ROLE_SCHEDULE_FIELDS</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga4781694c7666abac715b1b8d74150838</anchor>
      <arglist>(owner, member, mode_key, start_key, end_key)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>role_switch_sync</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga5edb45726fda3276560eafcfbbd5fdf3</anchor>
      <arglist>(const RoleSchedule *schedule, bool night_set, bool quiet_set)</arglist>
    </member>
    <member kind="function">
      <type>Role</type>
      <name>role_switch_role</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gad467aeff69d3041b59586643e8c0f317</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>role_switch_quiet_moved</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga4a9de82ac5eb60a71308e22ee629787d</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>plugin_source.h</name>
    <path>src/c/pebble/system/settings/</path>
    <filename>plugin__source_8h.html</filename>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <class kind="struct">PluginSourceSettings</class>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_KEEPS_WEATHER</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga7519f9e335dac1caa4af7e098ba595df</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_KEEPS_PANELS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gad0b3a96e42bf252d88539d92ab38a2cc</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_KEEPS_ANY</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga256177eefe8ca85558ab1950faeb5d0b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_WEATHER_LEN</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga990cbb3116efef955c98d6f789302b35</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_RESERVED_LEN</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga6ea710cb69b355d32c65d430ae8a105f</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_PANELS_LEN</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga315c6012dfe9698b144f02ce35afdfdd</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_VERSION</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga2443bbd036bbbdda30abfa06a473bdd0</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_FIRST_SIZE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaf0cade985b8b365b66441618bc5085a0</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_WEATHER_FIELD</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gadefc10b23da283a35b2957a7e6e6082c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_PANELS_FIELD</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gafa1540d62535ef8adac11e12d1212602</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_FIELDS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga172fb13323b731d043aefa0d66a751ce</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>setting_number.h</name>
    <path>src/c/pebble/system/settings/</path>
    <filename>setting__number_8h.html</filename>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SETTING_NUMBER_NONE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga0100d33870811870c4f3caf40aaef2a0</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>setting_number_byte</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga41be4842608abba1703a67d1e933cd7c</anchor>
      <arglist>(const SettingField *field, int32_t number, uint8_t held)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>setting_values.h</name>
    <path>src/c/pebble/system/settings/</path>
    <filename>setting__values_8h.html</filename>
    <includes id="wind_8h" name="wind.h" local="yes" import="no" module="no" objc="no">units/wind.h</includes>
    <member kind="enumeration">
      <type></type>
      <name>TimeFormat</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga25de3b313f6a766c08b5af9f3cac864d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_SYSTEM</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864da63335a13eb734c3302caeeb5b9d74485</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_12H</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864daed991c52c4fa5f4569d7213de1fa7763</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_24H</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864daf1d5570fd3277ed40a3b0378cf1a2f79</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_BEATS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864da7cda0e5d3eeee8e6f82b6ae89cf120d5</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_12H_NO_LEAD</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864da9522d658e373ea077be0a0edfaf58468</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864da4ffd6b05b8739bfa9443b3b08aaa447f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>StepsMode</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga6e6066815d52058ba7571050020ca960</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>STEPS_MODE_STEPS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga6e6066815d52058ba7571050020ca960aa29671c6c7e06670eb55a4a4f062e7fa</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>STEPS_MODE_MILES</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga6e6066815d52058ba7571050020ca960a062656b30d579c0240fb0328b9b95fbe</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>STEPS_MODE_KM</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga6e6066815d52058ba7571050020ca960a5bfc8f1e5575d9f15901d28ed9a82edf</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>STEPS_MODE_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga6e6066815d52058ba7571050020ca960ab5ce5ab146d3c8bd00eeb2c933937928</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>DistanceUnit</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga4c67a7b952f3804e2bd056cf95c4161a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DISTANCE_UNIT_KM</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga4c67a7b952f3804e2bd056cf95c4161aa9f93d9e27b923402d6c730122896530f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DISTANCE_UNIT_MILES</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga4c67a7b952f3804e2bd056cf95c4161aae026af054f0e10b7ae1896cf47ab26f3</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DISTANCE_UNIT_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga4c67a7b952f3804e2bd056cf95c4161aaca24a90c5e04e8f18619665261912ae9</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>VibeChoice</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga7b8aec224cacf74446d899e5eaab0819</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VIBE_NONE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga7b8aec224cacf74446d899e5eaab0819acea2b08ae811c660ece561bd9ee6075a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VIBE_SHORT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga7b8aec224cacf74446d899e5eaab0819a81c74b9772cdf17b4c1ba152a188f052</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VIBE_LONG</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga7b8aec224cacf74446d899e5eaab0819acebdbaa12797350abb41b9484f67de79</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VIBE_DOUBLE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga7b8aec224cacf74446d899e5eaab0819ad39a0395f1a3f01c96f7ea467c9bbc26</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VIBE_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga7b8aec224cacf74446d899e5eaab0819a1415e32b1347a563573ba9ce377f4856</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>BatteryDisplay</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaaec2354b2ba9c2f927d81fc5daf6d24d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>BATTERY_DISPLAY_BOTH</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ggaaec2354b2ba9c2f927d81fc5daf6d24da5e582ca0827de8a4e8fde4b51531e8c2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>BATTERY_DISPLAY_ICON</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ggaaec2354b2ba9c2f927d81fc5daf6d24da932a7cf8db1d4e388d04275565b50357</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>BATTERY_DISPLAY_PERCENT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ggaaec2354b2ba9c2f927d81fc5daf6d24dadb70a1bb92d4ea05d4d1ddf4b3f230d7</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>BATTERY_DISPLAY_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ggaaec2354b2ba9c2f927d81fc5daf6d24daa60c922484f7d2a88e9c7d42a8af9fb0</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>settings.c</name>
    <path>src/c/pebble/system/settings/</path>
    <filename>settings_8c.html</filename>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <includes id="plugin__source_8h" name="plugin_source.h" local="yes" import="no" module="no" objc="no">system/settings/plugin_source.h</includes>
    <includes id="setting__number_8h" name="setting_number.h" local="yes" import="no" module="no" objc="no">system/settings/setting_number.h</includes>
    <includes id="settings__chain_8h" name="settings_chain.h" local="yes" import="no" module="no" objc="no">system/settings/settings_chain.h</includes>
    <includes id="log_8h" name="log.h" local="yes" import="no" module="no" objc="no">system/log.h</includes>
    <includes id="tuple__read_8h" name="tuple_read.h" local="yes" import="no" module="no" objc="no">io/tuple_read.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SCHEMA_TAIL</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a94cecdf0ca24c34090b67ae74219410d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>EACH_SCHEMA</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>af5a0ec4c8af6087521e6c57d66a398ab</anchor>
      <arglist>(schema)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t *</type>
      <name>field_ptr</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a4e451783c285432de757a8e07473193d</anchor>
      <arglist>(const SettingsSchema *schema, const SettingField *field)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>get_version</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a50844639d64b22a4b3af0facb74ccf31</anchor>
      <arglist>(const SettingsSchema *schema)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>set_version</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>ad62598c57dd65d4124722127957f24cd</anchor>
      <arglist>(const SettingsSchema *schema, uint8_t version)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>build_index</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a06306d4021a430cb7838afe79711bc82</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>color_channel</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a6a4ffb328a62269e89060788a3940157</anchor>
      <arglist>(uint32_t byte)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>color_from_hex</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a4e4f02059ce1a056a7ea9757a4c6129d</anchor>
      <arglist>(uint32_t hex)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>color_to_hex</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a616476f1136e572530e52bedc804b1ad</anchor>
      <arglist>(uint8_t argb)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>set_default</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a06291abc8405abe00b6c197ff8b0a184</anchor>
      <arglist>(const SettingsSchema *schema, const SettingField *field)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>apply_defaults</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a8fd085e0bf9151d4771683129cb2964c</anchor>
      <arglist>(const SettingsSchema *schema)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>is_legal</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>ae0d9630a4e939723991708cd2264a602</anchor>
      <arglist>(const SettingsSchema *schema, const SettingField *field)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>sanitize</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a65b158704b02954e590b5e35d81a1557</anchor>
      <arglist>(const SettingsSchema *schema)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>save_schema</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a2cf5365c5efd32d58fee43dc10e0cb09</anchor>
      <arglist>(const SettingsSchema *schema)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>load_schema</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>ade6ab9e36147a4fcf04acd1f5264a98b</anchor>
      <arglist>(const SettingsSchema *schema)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>check_panel_keys</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a1d83b4d0fb1d7fb21172bcf44d50dea1</anchor>
      <arglist>(const SettingsSchema *head)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_init</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gabf78fb93dcb30f9c8f17cc2eaa9a934e</anchor>
      <arglist>(const SettingsSchema *head)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>settings_was_fresh</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga40b5dc5d02dfa2e8a630782dc5be7263</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>settings_plugin_panels</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gac589f9e6b121355751ac8720e51cf34f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_save</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab9d20e3758e874e18f045827a5cd29b3</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_mark_restored</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga311ba161873a4026937acc17c57525cc</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>settings_u8</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga3751b197b3c6a12637ebdf7ebc0ea997</anchor>
      <arglist>(SettingId id)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>settings_str</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab048a393e0f36aa1df969db0a34db046</anchor>
      <arglist>(SettingId id)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_set_u8</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaca6beaa8ac8e3de5499b406ebab187af</anchor>
      <arglist>(SettingId id, uint8_t value)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>settings_enum_count</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga7f6e82a36168e1d570748a8c18d0a30b</anchor>
      <arglist>(SettingId id)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>enum_text</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a895927e65d1e699baf9e552d266c02cc</anchor>
      <arglist>(uint8_t value, char *buf, size_t size)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint32_t</type>
      <name>field_value_size_max</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>af2864a2798c5e8551ec3217923c20354</anchor>
      <arglist>(const SettingField *field)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>settings_serialized_size_max</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga281a4f818f93bf883410d0222e21713b</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>settings_serialize</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8a25e0c1aea6e4cb033cefa62a590458</anchor>
      <arglist>(DictionaryIterator *iter)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>store_inbound</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>ab65ceffae451702a5088368044bc321a</anchor>
      <arglist>(const SettingsSchema *schema, const SettingField *field, const Tuple *tuple)</arglist>
    </member>
    <member kind="function">
      <type>SettingsInbound</type>
      <name>settings_apply_inbox</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga226c66180fb376a5888b279eca034417</anchor>
      <arglist>(DictionaryIterator *iter)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const SettingsSchema *</type>
      <name>s_primary</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a103a9efc5cd332137f9d11dca75ae011</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_was_fresh</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>aa467d3462915f91a8ef7e224cba65b46</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const SettingField *</type>
      <name>s_by_id</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>adcdaae53b13f19b99ab529c1fcf20f70</anchor>
      <arglist>[SETTING_COUNT]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t *</type>
      <name>s_value_by_id</name>
      <anchorfile>settings_8c.html</anchorfile>
      <anchor>a67c840328dc8fb92273a29fd2607fbc4</anchor>
      <arglist>[SETTING_COUNT]</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>settings.h</name>
    <path>src/c/pebble/system/settings/</path>
    <filename>settings_8h.html</filename>
    <class kind="struct">SettingField</class>
    <class kind="struct">SettingsSchema</class>
    <class kind="struct">SettingsInbound</class>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_PLUGIN_SOURCE_KEY</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga23404e19f790c5308f720b0237438e4f</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_PANELS_FIRST_KEY</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga88d1fd1a0e30e6f2a563434935f386bd</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_PANELS_KEY_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga60a3929e4db4ffc379eacc864a60c8fb</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_BLOB_SIZE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga9f418302396c6aa0b9d2bc9a2e75a9b0</anchor>
      <arglist>(blob)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_BLOB</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga3af4893cdd074306b3fcc30df1cb8a00</anchor>
      <arglist>(settings, first)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_FIRST_SIZE_</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8db432ced131d3416a56b8de4dd53bc2</anchor>
      <arglist>(first, settings)</arglist>
    </member>
    <member kind="typedef">
      <type>struct SettingsSchema</type>
      <name>SettingsSchema</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga4c71229864f5dc765a8b70c2c971fb99</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>SettingId</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga5b6861430c47031f602e2af972953f53</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_TEMPERATURE_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a1019e4e2d28c1701a2d2f31b733bb188</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_DATE_FORMAT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53af80c4cb917a7de898f4024852a77cf75</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_THEME</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a71f897633057f6efea0f87bd0ffaa5a2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_STEPS_MODE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53af493313f74aa611a4726b8beebe09ea4</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_DISTANCE_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53acb4709fec470f37af97855bcffbf6e19</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_TIME_FORMAT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53aa11a12d9cbe1d2e83e9ebdbb799582cf</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_BLUETOOTH_ICON</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53ac6fc547727f28528f43d6e9dafa34315</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_QUIET_TIME_ICON</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a72f06dd4e0dfaf0b724a5b3188e2c5bd</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_BLUETOOTH_VIBE_CONNECT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a4134cdbe739d3b5cfbaf90fa65312548</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_BLUETOOTH_VIBE_DISCONNECT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53aa7a8c945d5c0cc9cf86a295aa468dfc0</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_HOURLY_VIBE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a1cc0cdb25c54b97706636d1b0019e895</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_BATTERY_DISPLAY</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a55fd50c70be3d5855ed7ae3f9a158276</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_WIND_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a68913fe599618ea235f9a9caef1a4e5e</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_STEPS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53aad0f9ee37bfa1bb617f974f672fb39c8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_DISTANCE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a05f1b08ac5cdc868adfdea576608590f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_CALORIES</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a96f57cd6be2d4e363500bd285942252c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_ACTIVE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53ab508c79dca983bdb799f62f30d2d7cb1</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_SLEEP</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a0df7f456d2b7288352351e3d6a81ec2c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_HR</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53aede10bd18247edce24e871748cd46bec</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_VIBE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53acee3c8403241418124334a7ad4cf54ee</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_VIBE_CUSTOM</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53aca084c1e5164b5581188f2c2d4c55c81</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a426d509db457c0ed090c5cbe59517a33</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>SettingType</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8dfa1a122b59a38c38cc2824be723338</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_BOOL</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga8dfa1a122b59a38c38cc2824be723338ae6502b94eb9c2d9511fef893f08cf3be</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_ENUM_U8</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga8dfa1a122b59a38c38cc2824be723338a75134673575de8e48aec0067e543b066</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_CSTRING</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga8dfa1a122b59a38c38cc2824be723338af6eeeb0762facb761e45e86fea90b345</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_COLOR</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga8dfa1a122b59a38c38cc2824be723338a9a64de1bc8a9ea6b2eb8ad77c291fdf3</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_init</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gabf78fb93dcb30f9c8f17cc2eaa9a934e</anchor>
      <arglist>(const SettingsSchema *schema)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>settings_plugin_panels</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gac589f9e6b121355751ac8720e51cf34f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>settings_was_fresh</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga40b5dc5d02dfa2e8a630782dc5be7263</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_save</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab9d20e3758e874e18f045827a5cd29b3</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_mark_restored</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga311ba161873a4026937acc17c57525cc</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>settings_u8</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga3751b197b3c6a12637ebdf7ebc0ea997</anchor>
      <arglist>(SettingId id)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>settings_str</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab048a393e0f36aa1df969db0a34db046</anchor>
      <arglist>(SettingId id)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_set_u8</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaca6beaa8ac8e3de5499b406ebab187af</anchor>
      <arglist>(SettingId id, uint8_t value)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>settings_enum_count</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga7f6e82a36168e1d570748a8c18d0a30b</anchor>
      <arglist>(SettingId id)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>settings_serialized_size_max</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga281a4f818f93bf883410d0222e21713b</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>settings_serialize</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8a25e0c1aea6e4cb033cefa62a590458</anchor>
      <arglist>(DictionaryIterator *iter)</arglist>
    </member>
    <member kind="function">
      <type>SettingsInbound</type>
      <name>settings_apply_inbox</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga226c66180fb376a5888b279eca034417</anchor>
      <arglist>(DictionaryIterator *iter)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>settings_catalog.h</name>
    <path>src/c/pebble/system/settings/</path>
    <filename>settings__catalog_8h.html</filename>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <includes id="setting__values_8h" name="setting_values.h" local="yes" import="no" module="no" objc="no">system/settings/setting_values.h</includes>
    <includes id="goals_8h" name="goals.h" local="yes" import="no" module="no" objc="no">health/goals.h</includes>
    <includes id="hrv__choices_8h" name="hrv_choices.h" local="yes" import="no" module="no" objc="no">health/hrv_choices.h</includes>
    <includes id="hrv__log_8h" name="hrv_log.h" local="yes" import="no" module="no" objc="no">health/hrv_log.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gae38319f1a2067a1c9f6b2652bb41b226</anchor>
      <arglist>(key)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_COUNT_CHECKED</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga60da601435a75b4d496364449dd1060a</anchor>
      <arglist>(key, table_count)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_TEXT_FIELD</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga0271250d7b493166accb2f5412db7535</anchor>
      <arglist>(blob, member, bytes)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_DEFAULT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gacefbc55594446448ad80ff74406626a7</anchor>
      <arglist>(key)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_TEMPERATURE_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaeeceac8a6d66376b0fbb3b495e245a8c</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_DATE_FORMAT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga0c12e915c59b4b345fc99ff86bda1262</anchor>
      <arglist>(blob, member)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_THEME</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gad2d575c6e87c1859cd11cd814560f708</anchor>
      <arglist>(off, table_count)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_STEPS_MODE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga53d6cc56389abbc368788db97d0d747e</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_DISTANCE_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaba0654c3c38a9186e4ecc9732c481e4a</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_TIME_FORMAT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab20b6970a9c594d7d09fa91fb2f5d24b</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_BLUETOOTH_ICON</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga5f8c5ebca9a4cae4d21ee7a6b8280fb8</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_QUIET_TIME_ICON</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga85914fbaf222c55ef9c16f52c16fceb0</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_BLUETOOTH_VIBE_CONNECT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gae7d8e8aee5d1d672fbb7931627cf170c</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_BLUETOOTH_VIBE_DISCONNECT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8603b3236f69557a9e021326e5396ce7</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_HOURLY_VIBE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gadc1a8ba6bbe41444b7ba1906e5a7f536</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_BATTERY_DISPLAY</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga826e14901547c30cb46f62ebc9582a71</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_WIND_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga270513f4a67f8533c0b8d28e53cb6e52</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_STEPS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab28e3c958bb82c4a1fac39b5c7c13ab6</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_DISTANCE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga325c5ff4bd639a0931d0caf1b5dc1d15</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_CALORIES</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaa8625f6fe7ff97db37701fd56b072010</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_ACTIVE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8e8198e5e090c93cf87f2c2f56cfab14</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_SLEEP</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gadf946b6adece334f68415a4bc3c2d54b</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_HR</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gacad9a3f336ec70d1623d281b6965206b</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_VIBE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gac25588725ea8192c1501e7e8628eae80</anchor>
      <arglist>(blob, member)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_VIBE_CUSTOM</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga3e95bc017b7c63614d9c7c2a353eae3d</anchor>
      <arglist>(blob, member)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_SETTINGS_FIELDS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga16ef4163bc644b86e7c1d1ac6eb740ab</anchor>
      <arglist>(owner, member)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>settings_chain.h</name>
    <path>src/c/pebble/system/settings/</path>
    <filename>settings__chain_8h.html</filename>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_CHAIN_EACH</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gac06564560a442b796c3ae56c1be2f4a9</anchor>
      <arglist>(schema, head, tail)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static const SettingsSchema *</type>
      <name>settings_chain_first</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab3b5e81aea94a408da290199d66c0800</anchor>
      <arglist>(const SettingsSchema *head, const SettingsSchema *tail)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static const SettingsSchema *</type>
      <name>settings_chain_next</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gac722dd54f21bc2a4d1a44dd7b95f7571</anchor>
      <arglist>(const SettingsSchema *schema, const SettingsSchema *tail)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>settings_chain_has_field</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga501156d20707f95fbf16d066f4120fd4</anchor>
      <arglist>(const SettingsSchema *head, const uint32_t *message_key)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>settings_chain_has_key</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga9b68a17d307380fb0db49597095cb9fa</anchor>
      <arglist>(const SettingsSchema *head, uint32_t key)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>units.c</name>
    <path>src/c/pebble/system/units/</path>
    <filename>units_8c.html</filename>
    <includes id="units_8h" name="units.h" local="yes" import="no" module="no" objc="no">system/units/units.h</includes>
    <includes id="beats_8h" name="beats.h" local="yes" import="no" module="no" objc="no">clock/beats.h</includes>
    <includes id="distance_8h" name="distance.h" local="yes" import="no" module="no" objc="no">units/distance.h</includes>
    <member kind="function" static="yes">
      <type>static int32_t</type>
      <name>ms_into_bmt_day</name>
      <anchorfile>units_8c.html</anchorfile>
      <anchor>ae91f72639754ac5618e2ccafd1cff1a1</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>units_swatch_beats</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga6abe1f5f8efd60ddf21617822f0f6fd6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>units_ms_until_next_beat</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga85d3000cf6b4ab6360ff3df4e97add8e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>units_format_distance</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga94c81ab17362b08d64e0b2497730bbd5</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>units_format_distance_value</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga4132ffc49e378387d53b1a1171fd2b05</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>units_distance_unit</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga6c4edc61ad14869972212cf59a4f7d47</anchor>
      <arglist>(bool miles)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>units.h</name>
    <path>src/c/pebble/system/units/</path>
    <filename>units_8h.html</filename>
    <member kind="function">
      <type>int</type>
      <name>units_swatch_beats</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga6abe1f5f8efd60ddf21617822f0f6fd6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>units_ms_until_next_beat</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga85d3000cf6b4ab6360ff3df4e97add8e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>units_format_distance</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga94c81ab17362b08d64e0b2497730bbd5</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>units_format_distance_value</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga4132ffc49e378387d53b1a1171fd2b05</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>units_distance_unit</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga6c4edc61ad14869972212cf59a4f7d47</anchor>
      <arglist>(bool miles)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>vibe.c</name>
    <path>src/c/pebble/system/vibe/</path>
    <filename>vibe_8c.html</filename>
    <includes id="vibe_8h" name="vibe.h" local="yes" import="no" module="no" objc="no">system/vibe/vibe.h</includes>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <includes id="setting__values_8h" name="setting_values.h" local="yes" import="no" module="no" objc="no">system/settings/setting_values.h</includes>
    <includes id="health__store_8h" name="health_store.h" local="yes" import="no" module="no" objc="no">io/stores/health_store.h</includes>
    <includes id="time__store_8h" name="time_store.h" local="yes" import="no" module="no" objc="no">io/stores/time_store.h</includes>
    <includes id="hour__latch_8h" name="hour_latch.h" local="yes" import="no" module="no" objc="no">clock/hour_latch.h</includes>
    <includes id="goal__latch_8h" name="goal_latch.h" local="yes" import="no" module="no" objc="no">health/goal_latch.h</includes>
    <includes id="goal__vibe__pattern_8h" name="goal_vibe_pattern.h" local="yes" import="no" module="no" objc="no">health/goal_vibe_pattern.h</includes>
    <includes id="goals_8h" name="goals.h" local="yes" import="no" module="no" objc="no">health/goals.h</includes>
    <member kind="function">
      <type>void</type>
      <name>vibe_pulse</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga06fdc71bb88f3abae23d9c6ac8ef7c8e</anchor>
      <arglist>(VibePulse pulse)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_custom</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga005b71470c6beaa166cd9cc7c5cf10b1</anchor>
      <arglist>(const uint32_t *durations, uint32_t num_segments)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_choice</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga68e3aacc6c4efcb6b2827627e09da299</anchor>
      <arglist>(uint8_t choice)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_bt_transition</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga9b510de5a24f5136dfb470f5aa6aafd5</anchor>
      <arglist>(bool connected)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static time_t</type>
      <name>current_hour_start</name>
      <anchorfile>vibe_8c.html</anchorfile>
      <anchor>ac6e503c7200a4d17d92d72bf022b100a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_hourly</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga984f91ed1f50b63098f92155a219cc56</anchor>
      <arglist>(const struct tm *tick, uint8_t choice)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>play_goal_pattern</name>
      <anchorfile>vibe_8c.html</anchorfile>
      <anchor>a30771a4e67e5bb79d03814e09fb440ec</anchor>
      <arglist>(const char *text)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>goal_target</name>
      <anchorfile>vibe_8c.html</anchorfile>
      <anchor>acd58165798d67fa4f4acb85710a50876</anchor>
      <arglist>(SettingId id, int(*lookup)(uint8_t index))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_goal</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga7d39417dac99e4859ff926a73df9e8bd</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static HourLatch</type>
      <name>s_hour_latch</name>
      <anchorfile>vibe_8c.html</anchorfile>
      <anchor>ae7894f3fe6b89ec0d145e0333e66a1b0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_hourly_seeded</name>
      <anchorfile>vibe_8c.html</anchorfile>
      <anchor>a1a5df4ca02d3ced1f6fa3bb20fd17006</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static GoalLatch</type>
      <name>s_goal_latch</name>
      <anchorfile>vibe_8c.html</anchorfile>
      <anchor>ae71f4e05149e24ebda565f2336ce1806</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>vibe.h</name>
    <path>src/c/pebble/system/vibe/</path>
    <filename>vibe_8h.html</filename>
    <member kind="enumeration">
      <type></type>
      <name>VibePulse</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gabbe12c91a0e3541c91618e6765204e19</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VibePulseShort</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ggabbe12c91a0e3541c91618e6765204e19ae9aaea4d3226665ad0772d40537a1319</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VibePulseLong</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ggabbe12c91a0e3541c91618e6765204e19a362ca2d17606221941dfa679ddb9ecbe</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VibePulseDouble</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ggabbe12c91a0e3541c91618e6765204e19ae2653abdfc98405084bd8d0da715af1c</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_pulse</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga06fdc71bb88f3abae23d9c6ac8ef7c8e</anchor>
      <arglist>(VibePulse pulse)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_custom</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga005b71470c6beaa166cd9cc7c5cf10b1</anchor>
      <arglist>(const uint32_t *durations, uint32_t num_segments)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_choice</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga68e3aacc6c4efcb6b2827627e09da299</anchor>
      <arglist>(uint8_t choice)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_bt_transition</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga9b510de5a24f5136dfb470f5aa6aafd5</anchor>
      <arglist>(bool connected)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_hourly</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga984f91ed1f50b63098f92155a219cc56</anchor>
      <arglist>(const struct tm *tick, uint8_t choice)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_goal</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga7d39417dac99e4859ff926a73df9e8bd</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wake.c</name>
    <path>src/c/pebble/system/wake/</path>
    <filename>wake_8c.html</filename>
    <includes id="wake_8h" name="wake.h" local="yes" import="no" module="no" objc="no">system/wake/wake.h</includes>
    <includes id="health__store_8h" name="health_store.h" local="yes" import="no" module="no" objc="no">io/stores/health_store.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <includes id="raise__look_8h" name="raise_look.h" local="yes" import="no" module="no" objc="no">motion/raise_look.h</includes>
    <member kind="function">
      <type>bool</type>
      <name>wake_resting</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga7a8dcab20fc651efa62ffea81784017a</anchor>
      <arglist>(bool rest_on_low_battery)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>listen</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>a37d31a7f5e73d76994de35b658e4f04c</anchor>
      <arglist>(bool on)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>resting</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>ab4b8afdda74d902565f978884a837590</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>hrv_holding</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>ad82fef54945eb190634352c8f1396c5e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>wake_face</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>a03825f9f3162a9703ddd23a07f3e5ded</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_resume</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>afc4f947854d0be678f7b01015de54ce5</anchor>
      <arglist>(void *data)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_accel</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>abdd8aa0f3fddd9fc5279ad6551a4cd42</anchor>
      <arglist>(AccelData *data, uint32_t count)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>subscribe</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>a696bfa4bbc47b1e14e6aea9aa1318cad</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>on_flick</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>ac07d3cd10fb2dbb0c6faa5fd02ba0a90</anchor>
      <arglist>(AccelAxisType axis, int32_t direction)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>begin_raise</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>a95649f8aefea6f5b2146ffc0e16dc814</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wake_stop</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga778a748da733d11605087739ebfcc7d2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wake_start</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga02aca13dea1ccae6521bee2cd676bdf4</anchor>
      <arglist>(const WakeConfig *config)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wake_focus</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gaa128f95376bae556739ffea005246118</anchor>
      <arglist>(bool in_view)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static WakeConfig</type>
      <name>s_config</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>acc148f07b6ad26f3830eafd05cbc8392</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_started</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>ac1a2a666632a732eeb2dbfa5711cef33</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_in_view</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>a5bc6b2709c07d9bafa9046edfce48319</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_listening</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>ac5e655dc46c3ca32e95ba70de6b4235f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static RaiseLook</type>
      <name>s_look</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>a92ae7782d9825f011ece7abf48588f3f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static AppTimer *</type>
      <name>s_resume</name>
      <anchorfile>wake_8c.html</anchorfile>
      <anchor>ac671a69ff65e0d450bd255e13afed7ea</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wake.h</name>
    <path>src/c/pebble/system/wake/</path>
    <filename>wake_8h.html</filename>
    <class kind="struct">WakeConfig</class>
    <member kind="define">
      <type>#define</type>
      <name>WAKE_SAMPLES</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gab1e5f92e47f4d132f0092f5dc3d5e93b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WAKE_LOW_BATTERY</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga20a4fd350020ce860dc59ce4face0185</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WAKE_PAUSE_MS</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga923a7b0b09b47b156fe80bb78ecbb7bb</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WAKE_CHECK_MS</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga4177c69d7fd4c0f03dbe05733cbf574c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>WakeTrigger</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga8b599f45c9905b49b9e2cdb189c006b3</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WAKE_NONE</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gga8b599f45c9905b49b9e2cdb189c006b3a462e74ffe5d8d824613933c6b343eb85</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WAKE_FLICK</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gga8b599f45c9905b49b9e2cdb189c006b3a46fee6acc638d3bc1faa6ef0068c6e34</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WAKE_RAISE</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gga8b599f45c9905b49b9e2cdb189c006b3a39e4b8ca322870bb342174a1505298aa</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wake_start</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga02aca13dea1ccae6521bee2cd676bdf4</anchor>
      <arglist>(const WakeConfig *config)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wake_stop</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga778a748da733d11605087739ebfcc7d2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wake_focus</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gaa128f95376bae556739ffea005246118</anchor>
      <arglist>(bool in_view)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>wake_resting</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga7a8dcab20fc651efa62ffea81784017a</anchor>
      <arglist>(bool rest_on_low_battery)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>engine.c</name>
    <path>src/c/pebble/ui/engine/</path>
    <filename>engine_8c.html</filename>
    <includes id="engine_8h" name="engine.h" local="yes" import="no" module="no" objc="no">ui/engine/engine.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <includes id="paint__area_8h" name="paint_area.h" local="yes" import="no" module="no" objc="no">ui/paint_area.h</includes>
    <member kind="function" static="yes">
      <type>static TextLayer *</type>
      <name>zone_make_layer</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a3c69cb8a64e6a6d4816132cad1fe7a79</anchor>
      <arglist>(Layer *parent, const Zone *zone)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>text_width</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a0ea4a7818cf122b46d82952aa93168b7</anchor>
      <arglist>(const char *text, GFont font, GTextAlignment align)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>zone_set_text_fit</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>af2c6a247fc1fb96778041fdad59971e8</anchor>
      <arglist>(TextLayer *layer, const Zone *zone, const char *text)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static PaintArea</type>
      <name>area_of</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a59012b37530b88e43dc46df46086325a</anchor>
      <arglist>(GRect rect)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static GRect</type>
      <name>rect_of</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>ab82524b8c6da0385b447961d022a660d</anchor>
      <arglist>(PaintArea area)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static Layer *</type>
      <name>slot_layer</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>aa6354ee775ae5da031a63522ef4b3b71</anchor>
      <arglist>(uint8_t i)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static PaintArea</type>
      <name>slot_area</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a51190cf36c29897a89dd8003d091d6f8</anchor>
      <arglist>(uint8_t i)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>canvas_update</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a7fd5a1322d76874f4cc9f23e4733343b</anchor>
      <arglist>(Layer *layer, GContext *ctx)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>begin_marking</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a8820a7e83f3f01ef78a4adb02ec2ed34</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>settle_canvas</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a6830b0d7ecb3ab8b7ebf561ab645b72d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>draw_update</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>acea3c30698a26ada1bf81c4b8bff34a4</anchor>
      <arglist>(Layer *layer, GContext *ctx)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>build</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a79a6b7fc5a64b226b38077e891474536</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>destroy</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>aa52351d1dfae43c635aa490655abf35a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_init</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga80e9c91268f57dc6bd9233afc9d7a19f</anchor>
      <arglist>(Window *window, EngineBuild build_cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_set_background</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga73250a5bb3124a736c95087b02e40bb9</anchor>
      <arglist>(GColor background)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_deinit</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga371c44d7e8c48ce708a69bfd413a2a0e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_rebuild</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga878b25483298cd1601b2191e7eb9da87</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>repaint_slot</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>aa951c14b92f78cf5e7dd25b4ebf47007</anchor>
      <arglist>(uint8_t i)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_mark_dirty</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaec392c631ca5f1420f4ad730f2c0c8c5</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_mark_dirty_tags</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8cfbff710717e1257d8545775d7171b0</anchor>
      <arglist>(uint32_t changed)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static Window *</type>
      <name>s_window</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a3ddf81e700000ec6ae43c39a1be82d1c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static EngineBuild</type>
      <name>s_build</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>ad322bae72e6bc943d51af5902a99a3ad</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static EngineSlot</type>
      <name>s_slots</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>ab47e3dffda0fb3da71f5308551ff8937</anchor>
      <arglist>[ENGINE_SLOTS_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static Layer *</type>
      <name>s_layers</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a3fa7e2e9379aa307aa925cddced90a7d</anchor>
      <arglist>[ENGINE_SLOTS_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static TextLayer *</type>
      <name>s_text_layers</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>ad792650669a1fe7fbc8ddd2ea0cfbbe3</anchor>
      <arglist>[ENGINE_SLOTS_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static char</type>
      <name>s_last_text</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a3d49692c74bd5279da1b848ad2265459</anchor>
      <arglist>[ENGINE_SLOTS_MAX][24]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_count</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a7e54b2f45f314ed1fcc886592c28d8ea</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static Layer *</type>
      <name>s_canvas</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a6520629ff1c6abeda1b8fa94ce7b0747</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_changed_only</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>adbd06a450b4ab71053ecb8c6de5fabd1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static GColor</type>
      <name>s_background</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>aea48db660ae679ae71942021fdee52ec</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_whole</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a41e13a66436aa64e059bfd16454a2851</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_fill_whole</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a58e20a813c8776a8caebab09a691de06</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_painted</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a105eb3821905516dd0967c46d0350bc8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static PaintArea</type>
      <name>s_changed</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a0887604f908deaeddc1bf1ee05c15ffd</anchor>
      <arglist>[ENGINE_SLOTS_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static PaintArea</type>
      <name>s_wipe</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>ae48a2e7ec94fff5fb4f65e37b9a054a5</anchor>
      <arglist>[ENGINE_SLOTS_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static Layer *</type>
      <name>s_canvas</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a6520629ff1c6abeda1b8fa94ce7b0747</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_changed_only</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>adbd06a450b4ab71053ecb8c6de5fabd1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static GColor</type>
      <name>s_background</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>aea48db660ae679ae71942021fdee52ec</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_whole</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a41e13a66436aa64e059bfd16454a2851</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_fill_whole</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a58e20a813c8776a8caebab09a691de06</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static bool</type>
      <name>s_painted</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a105eb3821905516dd0967c46d0350bc8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static PaintArea</type>
      <name>s_changed</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>a0887604f908deaeddc1bf1ee05c15ffd</anchor>
      <arglist>[ENGINE_SLOTS_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static PaintArea</type>
      <name>s_wipe</name>
      <anchorfile>engine_8c.html</anchorfile>
      <anchor>ae48a2e7ec94fff5fb4f65e37b9a054a5</anchor>
      <arglist>[ENGINE_SLOTS_MAX]</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>engine.h</name>
    <path>src/c/pebble/ui/engine/</path>
    <filename>engine_8h.html</filename>
    <includes id="zone_8h" name="zone.h" local="yes" import="no" module="no" objc="no">ui/zone.h</includes>
    <class kind="struct">EngineSlot</class>
    <member kind="define">
      <type>#define</type>
      <name>ENGINE_SLOTS_MAX</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga60efc891e07d5be12f10e4c1dc7f43d9</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>uint8_t(*)</type>
      <name>EngineBuild</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gafb4e0c889ad43fc740ce8968464eead4</anchor>
      <arglist>(EngineSlot *out, uint8_t max, GRect bounds)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_init</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga80e9c91268f57dc6bd9233afc9d7a19f</anchor>
      <arglist>(Window *window, EngineBuild build)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_set_background</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga73250a5bb3124a736c95087b02e40bb9</anchor>
      <arglist>(GColor background)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_deinit</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga371c44d7e8c48ce708a69bfd413a2a0e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_rebuild</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga878b25483298cd1601b2191e7eb9da87</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_mark_dirty</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaec392c631ca5f1420f4ad730f2c0c8c5</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_mark_dirty_tags</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8cfbff710717e1257d8545775d7171b0</anchor>
      <arglist>(uint32_t changed)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>fonts.c</name>
    <path>src/c/pebble/ui/</path>
    <filename>fonts_8c.html</filename>
    <includes id="fonts_8h" name="fonts.h" local="yes" import="no" module="no" objc="no">ui/fonts.h</includes>
    <includes id="font__slots_8h" name="font_slots.h" local="yes" import="no" module="no" objc="no">ui/font_slots.h</includes>
    <includes id="log_8h" name="log.h" local="yes" import="no" module="no" objc="no">system/log.h</includes>
    <member kind="function" static="yes">
      <type>static void *</type>
      <name>load_font</name>
      <anchorfile>fonts_8c.html</anchorfile>
      <anchor>a3a29718b94e247c9ed0deb5016329b7b</anchor>
      <arglist>(uint32_t resource)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>unload_font</name>
      <anchorfile>fonts_8c.html</anchorfile>
      <anchor>a82bf9753020d031688b7e8bcd073fb8f</anchor>
      <arglist>(void *handle)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fonts_register</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad49c536818ff15a0e7535e258fbdd59b</anchor>
      <arglist>(FontId id, GFont handle)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fonts_register_system</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac0a1fd4baa979be69b65a646fd457ad8</anchor>
      <arglist>(FontId id, GFont handle)</arglist>
    </member>
    <member kind="function">
      <type>GFont</type>
      <name>fonts_get</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga7a313b71a1524d1183f9163522710472</anchor>
      <arglist>(FontId id)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fonts_unload_all</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab7fb11d15d23d2ef37c4baa9db129ee1</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>fonts_load</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5dd98d76023121d74003ec12118e65b2</anchor>
      <arglist>(FontId id, uint32_t resource_id)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>fonts_swap</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8ad877e9d1ef455a6f28358671f32602</anchor>
      <arglist>(FontId id, uint32_t resource_id)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static void *</type>
      <name>s_fonts</name>
      <anchorfile>fonts_8c.html</anchorfile>
      <anchor>a96e88a98eb7541bf26bd8e95f5fe33a8</anchor>
      <arglist>[FONT_SLOTS_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_states</name>
      <anchorfile>fonts_8c.html</anchorfile>
      <anchor>a2432dfac9ba36284dd7b0fc32b077d01</anchor>
      <arglist>[FONT_SLOTS_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_resources</name>
      <anchorfile>fonts_8c.html</anchorfile>
      <anchor>a47aabf2b33ad683b29143f2ff7d8b72e</anchor>
      <arglist>[FONT_SLOTS_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const FontSlots</type>
      <name>s_slots</name>
      <anchorfile>fonts_8c.html</anchorfile>
      <anchor>a2f1b45eaa59b3a595fb8fc1eae4db075</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>fonts.h</name>
    <path>src/c/pebble/ui/</path>
    <filename>fonts_8h.html</filename>
    <member kind="define">
      <type>#define</type>
      <name>FONT_SLOTS_MAX</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga4ca1872518ba74eea31ab554588e7398</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>uint8_t</type>
      <name>FontId</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8cad323339ccb30f88dae519c4e198f5</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fonts_register</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad49c536818ff15a0e7535e258fbdd59b</anchor>
      <arglist>(FontId id, GFont handle)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>fonts_load</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5dd98d76023121d74003ec12118e65b2</anchor>
      <arglist>(FontId id, uint32_t resource_id)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>fonts_swap</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8ad877e9d1ef455a6f28358671f32602</anchor>
      <arglist>(FontId id, uint32_t resource_id)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fonts_register_system</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac0a1fd4baa979be69b65a646fd457ad8</anchor>
      <arglist>(FontId id, GFont handle)</arglist>
    </member>
    <member kind="function">
      <type>GFont</type>
      <name>fonts_get</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga7a313b71a1524d1183f9163522710472</anchor>
      <arglist>(FontId id)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fonts_unload_all</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab7fb11d15d23d2ef37c4baa9db129ee1</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>icon_cache.c</name>
    <path>src/c/pebble/ui/</path>
    <filename>icon__cache_8c.html</filename>
    <includes id="icon__cache_8h" name="icon_cache.h" local="yes" import="no" module="no" objc="no">ui/icon_cache.h</includes>
    <includes id="icon__pack_8h" name="icon_pack.h" local="yes" import="no" module="no" objc="no">ui/icon_pack.h</includes>
    <class kind="struct">IconEntry</class>
    <member kind="define">
      <type>#define</type>
      <name>ICON_CACHE_MAX</name>
      <anchorfile>icon__cache_8c.html</anchorfile>
      <anchor>a25fec78ed8dc40aafa0ee6173a93e661</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>icon_tint</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gafa86e8ce9e0e424a0bb3b08e7dd3c04e</anchor>
      <arglist>(GBitmap *bmp, GColor color)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>px_alpha</name>
      <anchorfile>icon__cache_8c.html</anchorfile>
      <anchor>aa9b17bd6491a4fb807f99fb1b0a66a40</anchor>
      <arglist>(GBitmapFormat fmt, const uint8_t *data, const GColor *palette, int x)</arglist>
    </member>
    <member kind="function">
      <type>IconMargins</type>
      <name>icon_margins_of</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gabad4c43378e5bd3628da4131b2343ad5</anchor>
      <arglist>(GBitmap *bmp)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static GBitmap *</type>
      <name>load_packed</name>
      <anchorfile>icon__cache_8c.html</anchorfile>
      <anchor>a2934bbf73d3fc29ad4abc66c8ab0dc6f</anchor>
      <arglist>(uint32_t res, bool *no_room)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static GBitmap *</type>
      <name>load_icon</name>
      <anchorfile>icon__cache_8c.html</anchorfile>
      <anchor>aeeb8ab5406e622f1fae42501226eab36</anchor>
      <arglist>(uint32_t res, bool *no_room)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>coldest</name>
      <anchorfile>icon__cache_8c.html</anchorfile>
      <anchor>a326db277ceed74cbd4f3349faa7f7669</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>drop_entry</name>
      <anchorfile>icon__cache_8c.html</anchorfile>
      <anchor>a8598f6d8d65180e911480a8114d681ff</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static IconEntry *</type>
      <name>icon_entry</name>
      <anchorfile>icon__cache_8c.html</anchorfile>
      <anchor>aaa420ba9eb1f45c44be31a81a75e521c</anchor>
      <arglist>(uint32_t res)</arglist>
    </member>
    <member kind="function">
      <type>GBitmap *</type>
      <name>icon_get</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga7968af6a0c5eadec10e501121ec97760</anchor>
      <arglist>(uint32_t res)</arglist>
    </member>
    <member kind="function">
      <type>IconMargins</type>
      <name>icon_margins</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga2040f8e16081e8b48289641c6914c73f</anchor>
      <arglist>(uint32_t res)</arglist>
    </member>
    <member kind="function">
      <type>GSize</type>
      <name>icon_size</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaa15abf7931b6be2b608974a6c263c56e</anchor>
      <arglist>(uint32_t res)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>icon_align_trim</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab859f1d276edd74cad316c2b811d79cc</anchor>
      <arglist>(GAlign align, IconMargins m, int *trim_dx, int *trim_dy)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>icons_cleanup</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga3b5138fb45e8c6ce2ed2648318eefdab</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static IconEntry</type>
      <name>s_cache</name>
      <anchorfile>icon__cache_8c.html</anchorfile>
      <anchor>a18da54972932ec5215eb68625bc9b2fc</anchor>
      <arglist>[ICON_CACHE_MAX]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_cache_count</name>
      <anchorfile>icon__cache_8c.html</anchorfile>
      <anchor>a087e3f140143741a1c109e184bb4f93c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint32_t</type>
      <name>s_use_clock</name>
      <anchorfile>icon__cache_8c.html</anchorfile>
      <anchor>a8525e491c3ae583afac48b8313e3fc40</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>icon_cache.h</name>
    <path>src/c/pebble/ui/</path>
    <filename>icon__cache_8h.html</filename>
    <class kind="struct">IconMargins</class>
    <member kind="define">
      <type>#define</type>
      <name>ICON_IN_PACK</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga0d203af7c19ae9fa9a8a3722f2605988</anchor>
      <arglist>(pack, index)</arglist>
    </member>
    <member kind="function">
      <type>GBitmap *</type>
      <name>icon_get</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga7968af6a0c5eadec10e501121ec97760</anchor>
      <arglist>(uint32_t res)</arglist>
    </member>
    <member kind="function">
      <type>GSize</type>
      <name>icon_size</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaa15abf7931b6be2b608974a6c263c56e</anchor>
      <arglist>(uint32_t res)</arglist>
    </member>
    <member kind="function">
      <type>IconMargins</type>
      <name>icon_margins</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga2040f8e16081e8b48289641c6914c73f</anchor>
      <arglist>(uint32_t res)</arglist>
    </member>
    <member kind="function">
      <type>IconMargins</type>
      <name>icon_margins_of</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gabad4c43378e5bd3628da4131b2343ad5</anchor>
      <arglist>(GBitmap *bmp)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>icon_tint</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gafa86e8ce9e0e424a0bb3b08e7dd3c04e</anchor>
      <arglist>(GBitmap *bmp, GColor color)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>icon_align_trim</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab859f1d276edd74cad316c2b811d79cc</anchor>
      <arglist>(GAlign align, IconMargins margins, int *trim_dx, int *trim_dy)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>icons_cleanup</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga3b5138fb45e8c6ce2ed2648318eefdab</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readings_fields.c</name>
    <path>src/c/pebble/ui/</path>
    <filename>readings__fields_8c.html</filename>
    <includes id="readings__fields_8h" name="readings_fields.h" local="yes" import="no" module="no" objc="no">ui/readings_fields.h</includes>
    <includes id="readings__store_8h" name="readings_store.h" local="yes" import="no" module="no" objc="no">io/stores/readings_store.h</includes>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <includes id="readouts_8h" name="readouts.h" local="yes" import="no" module="no" objc="no">ui/readouts.h</includes>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>field_read</name>
      <anchorfile>readings__fields_8c.html</anchorfile>
      <anchor>ab3c1bc44b09b14d1d5757979c8c87c23</anchor>
      <arglist>(uint8_t slot, ReadingsField *field)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>readings_panel_fields</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad348e832fa78f2ba9ef10d19f4b22459</anchor>
      <arglist>(uint8_t number, int room, ReadingsPanelPlace *place, ReadingsField fields[READINGS_PANEL_FIELDS_MAX])</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readings_fields.h</name>
    <path>src/c/pebble/ui/</path>
    <filename>readings__fields_8h.html</filename>
    <includes id="readings__panels_8h" name="readings_panels.h" local="yes" import="no" module="no" objc="no">wire/readings_panels.h</includes>
    <class kind="struct">ReadingsField</class>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_FIELD_VALUE_LEN</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga469d3ffa29b39039f9ee3acbbded63d0</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>readings_panel_fields</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad348e832fa78f2ba9ef10d19f4b22459</anchor>
      <arglist>(uint8_t number, int room, ReadingsPanelPlace *place, ReadingsField fields[READINGS_PANEL_FIELDS_MAX])</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readouts.c</name>
    <path>src/c/pebble/ui/</path>
    <filename>readouts_8c.html</filename>
    <includes id="readouts_8h" name="readouts.h" local="yes" import="no" module="no" objc="no">ui/readouts.h</includes>
    <includes id="beats_8h" name="beats.h" local="yes" import="no" module="no" objc="no">clock/beats.h</includes>
    <includes id="clock__format_8h" name="clock_format.h" local="yes" import="no" module="no" objc="no">clock/clock_format.h</includes>
    <includes id="date_8h" name="date.h" local="yes" import="no" module="no" objc="no">clock/date.h</includes>
    <includes id="duration_8h" name="duration.h" local="yes" import="no" module="no" objc="no">clock/duration.h</includes>
    <includes id="moment_8h" name="moment.h" local="yes" import="no" module="no" objc="no">clock/moment.h</includes>
    <includes id="time__store_8h" name="time_store.h" local="yes" import="no" module="no" objc="no">io/stores/time_store.h</includes>
    <includes id="health__store_8h" name="health_store.h" local="yes" import="no" module="no" objc="no">io/stores/health_store.h</includes>
    <includes id="weather__store_8h" name="weather_store.h" local="yes" import="no" module="no" objc="no">io/stores/weather_store.h</includes>
    <includes id="location__store_8h" name="location_store.h" local="yes" import="no" module="no" objc="no">io/stores/location_store.h</includes>
    <includes id="phone__store_8h" name="phone_store.h" local="yes" import="no" module="no" objc="no">io/stores/phone_store.h</includes>
    <includes id="readings__store_8h" name="readings_store.h" local="yes" import="no" module="no" objc="no">io/stores/readings_store.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <includes id="setting__values_8h" name="setting_values.h" local="yes" import="no" module="no" objc="no">system/settings/setting_values.h</includes>
    <includes id="units_8h" name="units.h" local="yes" import="no" module="no" objc="no">system/units/units.h</includes>
    <includes id="cstring__fit_8h" name="cstring_fit.h" local="yes" import="no" module="no" objc="no">text/cstring_fit.h</includes>
    <includes id="number__format_8h" name="number_format.h" local="yes" import="no" module="no" objc="no">text/number_format.h</includes>
    <includes id="text__case_8h" name="text_case.h" local="yes" import="no" module="no" objc="no">text/text_case.h</includes>
    <includes id="wind_8h" name="wind.h" local="yes" import="no" module="no" objc="no">units/wind.h</includes>
    <includes id="weather__text_8h" name="weather_text.h" local="yes" import="no" module="no" objc="no">weather/weather_text.h</includes>
    <includes id="wx__label_8h" name="wx_label.h" local="yes" import="no" module="no" objc="no">weather/wx_label.h</includes>
    <member kind="function">
      <type>ClockStyle</type>
      <name>readout_clock_style</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab5f1a09dd549eed8ea0973e29360a7f3</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static const char *</type>
      <name>moment_text</name>
      <anchorfile>readouts_8c.html</anchorfile>
      <anchor>a222cc502d2e12e86827c7eef11c8baae</anchor>
      <arglist>(char *out, size_t n, time_t at)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>readout_reading</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga28c3a3d0f49949d2d6a526bcbfba46ad</anchor>
      <arglist>(char *out, size_t n, uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_time</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5f1ce126b5f8ddfb48e78d1077355883</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_meridiem</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad7314f0630f01d77249d12b3f5018d20</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_date</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga27e66e5fb5efa50e5cd3a641ca95f3e1</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>readout_date_shows_beats</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac815591cccd1783227eb1a656212c8c5</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_hr</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab74d674a3402d0c3ccb145f54ee4d5dc</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_steps</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga46b62b70722c1a8885049b5dd237aa7e</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_distance</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac85173b717439f199cd168b34b75030b</anchor>
      <arglist>(char *out, size_t n, bool miles, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_sleep</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad4cf372a89937741e74503399ab1d2a9</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_calories</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga05148353327d814a1c91216aa0634b77</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_active</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga3a660e52fc322ccc1673bbd6e82a4f2f</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static char</type>
      <name>temp_unit_letter</name>
      <anchorfile>readouts_8c.html</anchorfile>
      <anchor>a3e7f1f2af9e46b113b961b25c291b69b</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_temp</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaee4e7d275341c91bdbae7a5adc7ddc09</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_cond</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5d4d51464278e6e297e35ecf92b88666</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_high_low</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga11c91bdd0ef127157b1a03f22b7274ae</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_feels_like</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaf069c5a8279eedc1e6258821bb344b5b</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_dew_point</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga6cc2413c945aa9c7503b876cede46d25</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_humidity</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8240c49e2c8e6e3c83ebb0ce68befe4e</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_wind</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga6be4b7fa11b83872608d92f55cd237cd</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_uv</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga4397d50fbb7b715608cc28ed0e6b49b4</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_rain_chance</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga409c704dc0f36578f76a055c9768cc4b</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_pressure</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga61d0ccc61220a1c2aa1cc6d44e1003fd</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_sunrise</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga48447f59803bd1223172a8339321699f</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_sunset</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaf8e69b5ff0b60731c84b4ff2315bdd1e</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_lat</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaa2fe71cbe1755aae8977cad2d17e71ed</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_lon</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gacea2f8a4dcf1bff5344807e02a4842aa</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_phone_battery</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga89ae84ee592aa9854c2e5047545b145d</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_next_alarm</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga569fcb04e36b7d26e990a44974d07fbb</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_week</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga477b209dba08578e85c766f396e5c384</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_day_of_year</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac91baeecb695b15b277eab3e704e1fd4</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>readouts.h</name>
    <path>src/c/pebble/ui/</path>
    <filename>readouts_8h.html</filename>
    <includes id="clock__format_8h" name="clock_format.h" local="yes" import="no" module="no" objc="no">clock/clock_format.h</includes>
    <member kind="function">
      <type>void</type>
      <name>readout_time</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5f1ce126b5f8ddfb48e78d1077355883</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_meridiem</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad7314f0630f01d77249d12b3f5018d20</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_date</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga27e66e5fb5efa50e5cd3a641ca95f3e1</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>readout_date_shows_beats</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac815591cccd1783227eb1a656212c8c5</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>ClockStyle</type>
      <name>readout_clock_style</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab5f1a09dd549eed8ea0973e29360a7f3</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>readout_reading</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga28c3a3d0f49949d2d6a526bcbfba46ad</anchor>
      <arglist>(char *out, size_t n, uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_hr</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab74d674a3402d0c3ccb145f54ee4d5dc</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_steps</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga46b62b70722c1a8885049b5dd237aa7e</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_distance</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac85173b717439f199cd168b34b75030b</anchor>
      <arglist>(char *out, size_t n, bool miles, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_sleep</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad4cf372a89937741e74503399ab1d2a9</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_calories</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga05148353327d814a1c91216aa0634b77</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_active</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga3a660e52fc322ccc1673bbd6e82a4f2f</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_temp</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaee4e7d275341c91bdbae7a5adc7ddc09</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_cond</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5d4d51464278e6e297e35ecf92b88666</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_high_low</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga11c91bdd0ef127157b1a03f22b7274ae</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_feels_like</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaf069c5a8279eedc1e6258821bb344b5b</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_dew_point</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga6cc2413c945aa9c7503b876cede46d25</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_humidity</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8240c49e2c8e6e3c83ebb0ce68befe4e</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_wind</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga6be4b7fa11b83872608d92f55cd237cd</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_uv</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga4397d50fbb7b715608cc28ed0e6b49b4</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_rain_chance</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga409c704dc0f36578f76a055c9768cc4b</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_pressure</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga61d0ccc61220a1c2aa1cc6d44e1003fd</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_sunrise</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga48447f59803bd1223172a8339321699f</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_sunset</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaf8e69b5ff0b60731c84b4ff2315bdd1e</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_lat</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaa2fe71cbe1755aae8977cad2d17e71ed</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_lon</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gacea2f8a4dcf1bff5344807e02a4842aa</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_phone_battery</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga89ae84ee592aa9854c2e5047545b145d</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_next_alarm</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga569fcb04e36b7d26e990a44974d07fbb</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_week</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga477b209dba08578e85c766f396e5c384</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_day_of_year</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac91baeecb695b15b277eab3e704e1fd4</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>ring_words.c</name>
    <path>src/c/pebble/ui/</path>
    <filename>ring__words_8c.html</filename>
    <includes id="ring__words_8h" name="ring_words.h" local="yes" import="no" module="no" objc="no">ui/ring_words.h</includes>
    <includes id="ring__letter_8h" name="ring_letter.h" local="yes" import="no" module="no" objc="no">ui/ring_letter.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>STARTS_AT</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>afa00c9ac9f2245109d2986ac37070e3c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RETRY_PAINTS</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>a1d2df45dffbc54ff2616345a38dcdbb5</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>BOX_STEPS</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>ac0ec55cad8e0e20ea061d0376d90bd16</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>letter_range</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>a810088ea20da1827d9d068a19bce7656</anchor>
      <arglist>(ResHandle letters, char character, uint32_t *at, size_t *length)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>letter_width</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>a826341dee6b3683a0f1636bbf7cad0c3</anchor>
      <arglist>(ResHandle letters, char character)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>text_units</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>a44bb341031b49fe61962bc074341b15d</anchor>
      <arglist>(ResHandle letters, const char *text)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>place_letter</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>ae8e99bccf59dc319f552aaf25da77a65</anchor>
      <arglist>(const RingLetter *letter, RingPlace place, int cap, int along, RingPoint *placed)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static GRect</type>
      <name>word_box</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>a25eed16b7893aa55be88e594f7d2f3c7</anchor>
      <arglist>(RingPlace place, int length)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>add_letter</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>a032862787a2abd74c1fc4fbf4db42d31</anchor>
      <arglist>(RingCover *picture, const RingWord *word, ResHandle letters, char character, int cap, int along, uint8_t *hits)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>make_word</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>ac1262c167b56beeda92823abe35c924a</anchor>
      <arglist>(RingWord *word)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>inked</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>aaf6f9efc5c1093011e0c3ae3f8d59670</anchor>
      <arglist>(uint8_t under, int level, uint8_t ink)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>same_place</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>a1c5fb82dbea54964d0435ea9d00d65e7</anchor>
      <arglist>(RingPlace one, RingPlace other)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>same_text</name>
      <anchorfile>ring__words_8c.html</anchorfile>
      <anchor>a272a30bf5b2a7f34bfd08fed28ef92f3</anchor>
      <arglist>(const RingWord *word, uint32_t letters, const char *text)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_word_draw</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab3220222259368d7f50c0c4aafbbdfce</anchor>
      <arglist>(GContext *ctx, RingWord *word, uint32_t letters, const char *text, RingPlace place, GColor ink)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>ring_word_length</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5ff455e9b028cc81f348a4d593b2987d</anchor>
      <arglist>(const RingWord *word, uint32_t letters, const char *text, int size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_word_free</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gae970c861134a01150829d46536a9ab32</anchor>
      <arglist>(RingWord *word)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>ring_words.h</name>
    <path>src/c/pebble/ui/</path>
    <filename>ring__words_8h.html</filename>
    <class kind="struct">RingPlace</class>
    <class kind="struct">RingWord</class>
    <member kind="define">
      <type>#define</type>
      <name>RING_TEXT_MAX</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab1a6fa63c9492510dafed51bbf4a118a</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_word_draw</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab3220222259368d7f50c0c4aafbbdfce</anchor>
      <arglist>(GContext *ctx, RingWord *word, uint32_t letters, const char *text, RingPlace place, GColor ink)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>ring_word_length</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5ff455e9b028cc81f348a4d593b2987d</anchor>
      <arglist>(const RingWord *word, uint32_t letters, const char *text, int size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_word_free</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gae970c861134a01150829d46536a9ab32</anchor>
      <arglist>(RingWord *word)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>screen_copy.c</name>
    <path>src/c/pebble/ui/</path>
    <filename>screen__copy_8c.html</filename>
    <includes id="screen__copy_8h" name="screen_copy.h" local="yes" import="no" module="no" objc="no">ui/screen_copy.h</includes>
    <includes id="pixel__runs_8h" name="pixel_runs.h" local="yes" import="no" module="no" objc="no">ui/pixel_runs.h</includes>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>byte_a_pixel</name>
      <anchorfile>screen__copy_8c.html</anchorfile>
      <anchor>a6b7c07e4eb75ee2129c8f5576fba62eb</anchor>
      <arglist>(GBitmap *fb)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static size_t</type>
      <name>pack</name>
      <anchorfile>screen__copy_8c.html</anchorfile>
      <anchor>a4a461db74df3899ec52b1eaf910a9938</anchor>
      <arglist>(GBitmap *fb, uint8_t *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>screen_copy_keep</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga1dabb5758c1d821459894b12e7218d5b</anchor>
      <arglist>(ScreenCopy *copy, GContext *ctx)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>screen_copy_restore</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga2d2a852c5434428626fc259cfdcd7586</anchor>
      <arglist>(const ScreenCopy *copy, GContext *ctx)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>screen_copy_drop</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaa8e27108fb179c2d812c48566504a6a7</anchor>
      <arglist>(ScreenCopy *copy)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>screen_copy.h</name>
    <path>src/c/pebble/ui/</path>
    <filename>screen__copy_8h.html</filename>
    <class kind="struct">ScreenCopy</class>
    <member kind="function">
      <type>bool</type>
      <name>screen_copy_keep</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga1dabb5758c1d821459894b12e7218d5b</anchor>
      <arglist>(ScreenCopy *copy, GContext *ctx)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>screen_copy_restore</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga2d2a852c5434428626fc259cfdcd7586</anchor>
      <arglist>(const ScreenCopy *copy, GContext *ctx)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>screen_copy_drop</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaa8e27108fb179c2d812c48566504a6a7</anchor>
      <arglist>(ScreenCopy *copy)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>icons.c</name>
    <path>src/c/pebble/ui/weather/</path>
    <filename>icons_8c.html</filename>
    <includes id="icons_8h" name="icons.h" local="yes" import="no" module="no" objc="no">ui/weather/icons.h</includes>
  </compound>
  <compound kind="file">
    <name>icons.h</name>
    <path>src/c/pebble/ui/weather/</path>
    <filename>icons_8h.html</filename>
    <includes id="wire__caps_8g_8h" name="wire_caps.g.h" local="yes" import="no" module="no" objc="no">wire/wire_caps.g.h</includes>
    <member kind="function">
      <type>uint32_t</type>
      <name>wx_resource_for</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga9a50b66845b71a795a1739d45b510875</anchor>
      <arglist>(const char *condition)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>icons_table.g.h</name>
    <path>src/c/pebble/ui/weather/</path>
    <filename>icons__table_8g_8h.html</filename>
    <includes id="wx__cond_8g_8h" name="wx_cond.g.h" local="yes" import="no" module="no" objc="no">weather/wx_cond.g.h</includes>
    <member kind="define">
      <type>#define</type>
      <name>WX_ICON_UNKNOWN</name>
      <anchorfile>icons__table_8g_8h.html</anchorfile>
      <anchor>ac03e399b65ce924ec257508fd05a6cac</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const uint16_t</type>
      <name>s_wx_icons</name>
      <anchorfile>icons__table_8g_8h.html</anchorfile>
      <anchor>ad53e6ea8069191666e8c60971286c099</anchor>
      <arglist>[WX_COND_COUNT][2]</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wire_gbitmap.c</name>
    <path>src/c/pebble/ui/</path>
    <filename>wire__gbitmap_8c.html</filename>
    <includes id="wire__gbitmap_8h" name="wire_gbitmap.h" local="yes" import="no" module="no" objc="no">ui/wire_gbitmap.h</includes>
    <member kind="function">
      <type>GBitmap *</type>
      <name>wire_gbitmap_create</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga827cc717754ad0e16f848348f5ac9c06</anchor>
      <arglist>(const WireBitmap *bitmap)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>wire_gbitmap.h</name>
    <path>src/c/pebble/ui/</path>
    <filename>wire__gbitmap_8h.html</filename>
    <includes id="wire__bitmap_8h" name="wire_bitmap.h" local="yes" import="no" module="no" objc="no">wire/wire_bitmap.h</includes>
    <member kind="function">
      <type>GBitmap *</type>
      <name>wire_gbitmap_create</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga827cc717754ad0e16f848348f5ac9c06</anchor>
      <arglist>(const WireBitmap *bitmap)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>zone.h</name>
    <path>src/c/pebble/ui/</path>
    <filename>zone_8h.html</filename>
    <includes id="fonts_8h" name="fonts.h" local="yes" import="no" module="no" objc="no">ui/fonts.h</includes>
    <class kind="struct">Zone</class>
  </compound>
  <compound kind="file">
    <name>dev_config.c</name>
    <path>src/plugins/dev/c/dev/</path>
    <filename>dev__config_8c.html</filename>
    <includes id="dev__config_8h" name="dev_config.h" local="yes" import="no" module="no" objc="no">dev/dev_config.h</includes>
  </compound>
  <compound kind="file">
    <name>dev_config.h</name>
    <path>src/plugins/dev/c/dev/</path>
    <filename>dev__config_8h.html</filename>
    <includes id="hrv__log_8h" name="hrv_log.h" local="yes" import="no" module="no" objc="no">health/hrv_log.h</includes>
    <includes id="health__store_8h" name="health_store.h" local="yes" import="no" module="no" objc="no">io/stores/health_store.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <includes id="readings__store_8h" name="readings_store.h" local="yes" import="no" module="no" objc="no">io/stores/readings_store.h</includes>
    <class kind="struct">DevSetting</class>
    <class kind="struct">DevStep</class>
    <class kind="struct">DevReadings</class>
    <class kind="struct">DevDate</class>
    <class kind="struct">DevRun</class>
    <class kind="struct">DevPanel</class>
    <class kind="struct">DevVariant</class>
    <class kind="struct">DevHourReading</class>
    <class kind="struct">DevHrvReading</class>
    <class kind="struct">DevEvent</class>
    <class kind="struct">DevHealth</class>
    <class kind="struct">DevReadingStrip</class>
    <class kind="struct">DevSystem</class>
    <member kind="define">
      <type>#define</type>
      <name>DEV_NONE</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga3288368bafa527ef05f6705a3a6808d8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>DevValueType</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga679ad3447bb9eba149cf367cd9c0eff1</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_VALUE_NUMBER</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gga679ad3447bb9eba149cf367cd9c0eff1ae7e38b85e1b38d1f4d4099ae55c0af04</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_VALUE_TEXT</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gga679ad3447bb9eba149cf367cd9c0eff1a63afa11ba69e4378510e7fd2b04381a4</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>DevStore</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga72f9ed7498486290682f9f71e83a35c2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_STORE_COUNT</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gga72f9ed7498486290682f9f71e83a35c2a48645b2e6a5c3efc51e5ae3956b240c2</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_show_panel</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gad48bb03bf89822c657c3afd02edebe70</anchor>
      <arglist>(int panel, int size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_show_variant</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga8db570cf37220083d4182303700265c3</anchor>
      <arglist>(int variant, int panel, int size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_show_layout</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga4e8d69cd43d2406d1ebbc9d2ae56bc58</anchor>
      <arglist>(const char *layout)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_config_apply_settings</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gaf30f694e40ab6afd85e1968d4760430a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>dev_config_pick</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga0e8ac61910770193b47dd05ef3fc5957</anchor>
      <arglist>(DevStore store)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>dev_config_date_pick</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gad13522365b30059bb224c0179b7687fe</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_config_pin</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga44e8f0128ee27bae8fedcbc7d767e60e</anchor>
      <arglist>(struct tm *when)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>dev_config_seed</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gaca1272da503307b016c82d6507b5097d</anchor>
      <arglist>(DevStore store)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint16_t</type>
      <name>dev_config_walk_count</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga4f6abc3104307260df803e409c3832d5</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_config_walk_show</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga2dcf173ee99499b6a71740b0ac62bfcf</anchor>
      <arglist>(uint16_t step)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>dev_hooks.h</name>
    <path>src/plugins/dev/c/dev/</path>
    <filename>dev__hooks_8h.html</filename>
    <includes id="dev__config_8h" name="dev_config.h" local="yes" import="no" module="no" objc="no">dev/dev_config.h</includes>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>dev_seed_stores</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gadf53283b086362bedf9d7b445e457ea4</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_start</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga51d93254270b5de85c1a52d484bc4f74</anchor>
      <arglist>(void(*apply_theme)(void))</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_stop</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gabefedd1cbff9a29f82f78f8bf92352f9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_force_time</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga0fc1db4f8d84b98e40c608c63b2395af</anchor>
      <arglist>(struct tm *when)</arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>dev_walk.c</name>
    <path>src/plugins/dev/c/dev/</path>
    <filename>dev__walk_8c.html</filename>
    <includes id="dev__walk_8h" name="dev_walk.h" local="yes" import="no" module="no" objc="no">dev/dev_walk.h</includes>
    <includes id="dev__config_8h" name="dev_config.h" local="yes" import="no" module="no" objc="no">dev/dev_config.h</includes>
    <includes id="time__store_8h" name="time_store.h" local="yes" import="no" module="no" objc="no">io/stores/time_store.h</includes>
    <includes id="weather__store_8h" name="weather_store.h" local="yes" import="no" module="no" objc="no">io/stores/weather_store.h</includes>
    <includes id="health__store_8h" name="health_store.h" local="yes" import="no" module="no" objc="no">io/stores/health_store.h</includes>
    <includes id="system__store_8h" name="system_store.h" local="yes" import="no" module="no" objc="no">io/stores/system_store.h</includes>
    <includes id="location__store_8h" name="location_store.h" local="yes" import="no" module="no" objc="no">io/stores/location_store.h</includes>
    <includes id="stock__store_8h" name="stock_store.h" local="yes" import="no" module="no" objc="no">io/stores/stock_store.h</includes>
    <includes id="crypto__store_8h" name="crypto_store.h" local="yes" import="no" module="no" objc="no">io/stores/crypto_store.h</includes>
    <includes id="calendar__store_8h" name="calendar_store.h" local="yes" import="no" module="no" objc="no">io/stores/calendar_store.h</includes>
    <includes id="phone__store_8h" name="phone_store.h" local="yes" import="no" module="no" objc="no">io/stores/phone_store.h</includes>
    <includes id="music__store_8h" name="music_store.h" local="yes" import="no" module="no" objc="no">io/stores/music_store.h</includes>
    <includes id="readings__store_8h" name="readings_store.h" local="yes" import="no" module="no" objc="no">io/stores/readings_store.h</includes>
    <includes id="appmessage__features_8h" name="appmessage_features.h" local="yes" import="no" module="no" objc="no">io/appmessage/appmessage_features.h</includes>
    <includes id="settings_8h" name="settings.h" local="yes" import="no" module="no" objc="no">system/settings/settings.h</includes>
    <includes id="engine_8h" name="engine.h" local="yes" import="no" module="no" objc="no">ui/engine/engine.h</includes>
    <class kind="struct">DevShot</class>
    <class kind="struct">[struct].s_fixed</class>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>seed_shot</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a0d50aab0fcb61728053f2ac0cb2aee53</anchor>
      <arglist>(const DevShot *shot)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>seed_shot_weather</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a45325cb7346999702ac804338e18b8a9</anchor>
      <arglist>(const DevShot *shot)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>seed_rest_store</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>ac3ef341c5f6409e64a09d12cfd2cd308</anchor>
      <arglist>(DevStore store)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>seed_rest</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>af6eea15621d14fff2f2d48ea651b26a6</anchor>
      <arglist>(bool all)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>repaint</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a5a83e9755898afb2b344fcf4dbbbef8c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>show_theme</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>aef8cd635412bba94697c47e838fddbca</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>show_step</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a8470f3e887d81bbf0718c59caddfe4e9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>tap_handler</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a562c18803644a3ae69effdc57b5ccf91</anchor>
      <arglist>(AccelAxisType axis, int32_t direction)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_walk_seed_stores</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gad7d36031f9102cac1d91f9d66079d9ed</anchor>
      <arglist>(int hour, int min)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_walk_init</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga881065800617954a0fd094063774f0d9</anchor>
      <arglist>(DevWalkMode mode, void(*apply_theme)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_walk_deinit</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga1ff4ca8046b48b20d4d60258901384c1</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const struct @337347247241174026125101045250041056377017370105</type>
      <name>s_fixed</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>aa91d6e818850cb441758cd44ac29ef88</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const DevShot</type>
      <name>s_shots</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>ac25bab8a664832452512cea49fba4bab</anchor>
      <arglist>[]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static DevWalkMode</type>
      <name>s_mode</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a0dfed1fc4a58a0b8d59b3c8cfc20b767</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static void(*)</type>
      <name>s_apply_theme</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a64a674fa95930169baa46bbb3ac437c4</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_theme</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>afcaa9a965b7eaadd0552070c0b7eeb82</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint16_t</type>
      <name>s_step</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a4cbf4152740f8faa22cb79da35576c8b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static int</type>
      <name>s_hour</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>ab37f9bc781877575967ffb6110c32529</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static int</type>
      <name>s_minute</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>ab5090bdb6421b46ebdbb010b88a0dae2</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static const DevStore</type>
      <name>s_rest</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a98921b1adb1a49cb0b5a46fd09532248</anchor>
      <arglist>[]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_rest_picks</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a16cc87be5d34ca09cdcd572bac330b36</anchor>
      <arglist>[ARRAY_LENGTH(s_rest)]</arglist>
    </member>
    <member kind="variable" static="yes">
      <type>static uint8_t</type>
      <name>s_rest_date</name>
      <anchorfile>dev__walk_8c.html</anchorfile>
      <anchor>a783ee4999c8e87981cea43a7c6276e1a</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="file">
    <name>dev_walk.h</name>
    <path>src/plugins/dev/c/dev/</path>
    <filename>dev__walk_8h.html</filename>
    <member kind="enumeration">
      <type></type>
      <name>DevWalkMode</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gabd7169bdf3c69ae6ffe751b975f1fadd</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_WALK_NONE</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ggabd7169bdf3c69ae6ffe751b975f1faddae5c1f92f3e0ce1d4f302715625f3d2ca</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_WALK_THEMES</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ggabd7169bdf3c69ae6ffe751b975f1faddac0d36779d185db570fe780315e64261d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_WALK_CONFIG</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ggabd7169bdf3c69ae6ffe751b975f1fadda9c175b36d1c3314bf674499dc4fe7176</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_walk_seed_stores</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gad7d36031f9102cac1d91f9d66079d9ed</anchor>
      <arglist>(int hour, int min)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_walk_init</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga881065800617954a0fd094063774f0d9</anchor>
      <arglist>(DevWalkMode mode, void(*apply_theme)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_walk_deinit</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga1ff4ca8046b48b20d4d60258901384c1</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>[struct].s_fixed</name>
    <filename>struct_0fstruct_0e_8s__fixed.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>calories</name>
      <anchorfile>struct_0fstruct_0e_8s__fixed.html</anchorfile>
      <anchor>a3aef642ea830252c418387bb9331342c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>sleep_min</name>
      <anchorfile>struct_0fstruct_0e_8s__fixed.html</anchorfile>
      <anchor>a85a2a81d7e03a3f25205c85b1f08d8dd</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>active_min</name>
      <anchorfile>struct_0fstruct_0e_8s__fixed.html</anchorfile>
      <anchor>acbb3138223564be2d44b7f7cd1abd26f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>distance_m</name>
      <anchorfile>struct_0fstruct_0e_8s__fixed.html</anchorfile>
      <anchor>a4ad4a4626c800920155f2409f1d71226</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>lat</name>
      <anchorfile>struct_0fstruct_0e_8s__fixed.html</anchorfile>
      <anchor>a74b97d14e2be5e70d0ad5e79dd53e265</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>lon</name>
      <anchorfile>struct_0fstruct_0e_8s__fixed.html</anchorfile>
      <anchor>aededa9781856985a2837fa0d086a38ef</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>[struct].s_handlers</name>
    <filename>struct_0fstruct_0e_8s__handlers.html</filename>
    <member kind="variable">
      <type>WeatherHandler</type>
      <name>on_weather</name>
      <anchorfile>struct_0fstruct_0e_8s__handlers.html</anchorfile>
      <anchor>a69f4025ef640e22fdbdfd1b8abda2563</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>CoordsHandler</type>
      <name>on_coords</name>
      <anchorfile>struct_0fstruct_0e_8s__handlers.html</anchorfile>
      <anchor>ac75dc0a5cf7ad1a997637c47e0f21b03</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>SettingsChangedHandler</type>
      <name>on_settings_changed</name>
      <anchorfile>struct_0fstruct_0e_8s__handlers.html</anchorfile>
      <anchor>aea93a03a20cd498ea7b38fd7878944b5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>UnitChangedHandler</type>
      <name>on_unit_changed</name>
      <anchorfile>struct_0fstruct_0e_8s__handlers.html</anchorfile>
      <anchor>a16abc213f8353b8189883a65cc18c656</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>StockStripHandler</type>
      <name>on_stock_strip</name>
      <anchorfile>struct_0fstruct_0e_8s__handlers.html</anchorfile>
      <anchor>a9956f39bd575f4584916564bd5703ef7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>CalendarStripHandler</type>
      <name>on_calendar_strip</name>
      <anchorfile>struct_0fstruct_0e_8s__handlers.html</anchorfile>
      <anchor>ae620e28c9358d52d80d1c44736a01299</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>[struct].s_hours</name>
    <filename>struct_0fstruct_0e_8s__hours.html</filename>
    <member kind="variable">
      <type>uint16_t</type>
      <name>step_hourly</name>
      <anchorfile>struct_0fstruct_0e_8s__hours.html</anchorfile>
      <anchor>abd059fa328e9264564b60957fb56696f</anchor>
      <arglist>[HOURS_PER_DAY]</arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>step_hours</name>
      <anchorfile>struct_0fstruct_0e_8s__hours.html</anchorfile>
      <anchor>a848ed5523b067bf05dd5907529261202</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>[struct].s_state</name>
    <filename>struct_0fstruct_0e_8s__state.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>hr</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a69dfa550f32ab21f5c6c5d378d8acd7f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>steps</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>ae463a880e2607355d222974f60b31907</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>calories</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a87fa654bed2286d1a29fa1d3815c44d2</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>sleep_min</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a4ff82846014207e0597ba097ec0aa0c8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>active_min</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a11d0ef78d29da6a774cd888998da275f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>distance_m</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a6bae943d352d4ea4b1a3f3085e626110</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>CalendarStrip</type>
      <name>strip</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a159cde20b06213ce3c284be791802f9d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>last_sync</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a76fab064443fccad957cca54b5bf2c27</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>tag</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a6b42b043dd8aa439301e3ef7f088d97e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>lat</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a49d22b97f22f8f3b5f52e9c3f5320abd</anchor>
      <arglist>[20]</arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>lon</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>ab9a6be89c66daedb8c2c8cf463e543e9</anchor>
      <arglist>[20]</arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>battery_level</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a5342d9c4d055ae70b79f91132fa02d4b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>charging</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>addc8e821b664e115fe20565aa835a42d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>LinkState</type>
      <name>link</name>
      <anchorfile>struct_0fstruct_0e_8s__state.html</anchorfile>
      <anchor>a21ac9c99ae8ee34bcc3bc028d7e10495</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>[struct].s_window</name>
    <filename>struct_0fstruct_0e_8s__window.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>hr_history</name>
      <anchorfile>struct_0fstruct_0e_8s__window.html</anchorfile>
      <anchor>a4d76d9a5f88589d6d9c83fab6cb4be15</anchor>
      <arglist>[HR_HISTORY_MINUTES]</arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>hr_last_min</name>
      <anchorfile>struct_0fstruct_0e_8s__window.html</anchorfile>
      <anchor>a9b95b17d3bad6b5c13592bb635aab58f</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>CalendarConfig</name>
    <filename>structCalendarConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structCalendarConfig.html</anchorfile>
      <anchor>a686613ad49821e6aab85b1ff80eb9ac7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>poll_min</name>
      <anchorfile>structCalendarConfig.html</anchorfile>
      <anchor>acb8009a48a79bd45de23069a2a9160f8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>persist_key</name>
      <anchorfile>structCalendarConfig.html</anchorfile>
      <anchor>a28bab0644bbdd2302aea9e28f11b1dc8</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>CalendarEvent</name>
    <filename>structCalendarEvent.html</filename>
    <member kind="variable">
      <type>time_t</type>
      <name>start</name>
      <anchorfile>structCalendarEvent.html</anchorfile>
      <anchor>a35709dd02442840c04c3b8f55df74bd9</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>end</name>
      <anchorfile>structCalendarEvent.html</anchorfile>
      <anchor>a69c9ffe9bd08ab6d24ba17bedd033be4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>all_day</name>
      <anchorfile>structCalendarEvent.html</anchorfile>
      <anchor>a169531a172f31f86d98b773c59209a04</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>title</name>
      <anchorfile>structCalendarEvent.html</anchorfile>
      <anchor>a6fc555791791a4a6738122267e7891fa</anchor>
      <arglist>[CAL_TITLE_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>location</name>
      <anchorfile>structCalendarEvent.html</anchorfile>
      <anchor>a33d3f80513e76379d78b3fa3617167ae</anchor>
      <arglist>[CAL_LOC_LEN]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>CalendarPersist</name>
    <filename>structCalendarPersist.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>tag</name>
      <anchorfile>structCalendarPersist.html</anchorfile>
      <anchor>ae1a586fe7cef0f2f8c9bd272419823a1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>count</name>
      <anchorfile>structCalendarPersist.html</anchorfile>
      <anchor>ab7ff281f30f99dc0780b00c6a1acf883</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>CalendarEvent</type>
      <name>event</name>
      <anchorfile>structCalendarPersist.html</anchorfile>
      <anchor>aec7795407c3e51ac596988c7e65e4ad1</anchor>
      <arglist>[CALENDAR_PERSIST_SLOTS]</arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>last_sync</name>
      <anchorfile>structCalendarPersist.html</anchorfile>
      <anchor>a9ba0dbe5f0bd8c2114bacc0be1385f11</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>CalendarSeed</name>
    <filename>structCalendarSeed.html</filename>
    <member kind="variable">
      <type>const CalendarStrip *</type>
      <name>strip</name>
      <anchorfile>structCalendarSeed.html</anchorfile>
      <anchor>ae30b59c3ff9a7e08801f875e88e94e50</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>CalendarStrip</name>
    <filename>structCalendarStrip.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>count</name>
      <anchorfile>structCalendarStrip.html</anchorfile>
      <anchor>a72c606e3a79d61f51137e7ab7630ffd2</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>CalendarEvent</type>
      <name>event</name>
      <anchorfile>structCalendarStrip.html</anchorfile>
      <anchor>ab1ebd00551b1b306009bf85fca08746e</anchor>
      <arglist>[CALENDAR_SLOTS_MAX]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>CallbackList</name>
    <filename>structCallbackList.html</filename>
    <member kind="variable">
      <type>CallbackListFn *</type>
      <name>entries</name>
      <anchorfile>structCallbackList.html</anchorfile>
      <anchor>a7cb0e28a0c100340f47600574a57e79a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>max</name>
      <anchorfile>structCallbackList.html</anchorfile>
      <anchor>ad33600bd393ae2c2c781e19ac92d9daa</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>count</name>
      <anchorfile>structCallbackList.html</anchorfile>
      <anchor>abfedc29c17bb9afb36b5b966f70a9f2d</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>CryptoConfig</name>
    <filename>structCryptoConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structCryptoConfig.html</anchorfile>
      <anchor>ad8bfe14672ab2eb183166d070ddf7018</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>poll_min</name>
      <anchorfile>structCryptoConfig.html</anchorfile>
      <anchor>a75d66831593dab83e87277ec2c1cf447</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>persist_key</name>
      <anchorfile>structCryptoConfig.html</anchorfile>
      <anchor>ad140680a513998f7ffef537a61c9bcae</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>CryptoSeed</name>
    <filename>structCryptoSeed.html</filename>
    <member kind="variable">
      <type>const StockStrip *</type>
      <name>strip</name>
      <anchorfile>structCryptoSeed.html</anchorfile>
      <anchor>a003592fb9fbcff3c597dc9630d13a4ab</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevDate</name>
    <filename>structDevDate.html</filename>
    <member kind="variable">
      <type>int16_t</type>
      <name>year</name>
      <anchorfile>structDevDate.html</anchorfile>
      <anchor>ade1c9d6745e6593ead39b22e48a94ad3</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>month</name>
      <anchorfile>structDevDate.html</anchorfile>
      <anchor>a602a6ae686e233fd864d739cc3a52dc9</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>day</name>
      <anchorfile>structDevDate.html</anchorfile>
      <anchor>aeaf318f0b3e08719a24fc1baa93d7ca5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>weekday</name>
      <anchorfile>structDevDate.html</anchorfile>
      <anchor>ad803221f320da8258aea5b4937b4faea</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>year_day</name>
      <anchorfile>structDevDate.html</anchorfile>
      <anchor>a4063531afb8cce5fe1cc093b93c6a1fb</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevEvent</name>
    <filename>structDevEvent.html</filename>
    <member kind="variable">
      <type>const char *</type>
      <name>title</name>
      <anchorfile>structDevEvent.html</anchorfile>
      <anchor>af5e1419132bd816da719aa078b5d9b5f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>location</name>
      <anchorfile>structDevEvent.html</anchorfile>
      <anchor>af0f3090d7297fded73d2e18b2f590dc4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>all_day</name>
      <anchorfile>structDevEvent.html</anchorfile>
      <anchor>aaea3a3cd92aefecf98d0cb8bed55f34b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int32_t</type>
      <name>in_minutes</name>
      <anchorfile>structDevEvent.html</anchorfile>
      <anchor>ada6cd3b717cc6cab6c4bf651e9e8257e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int32_t</type>
      <name>minutes</name>
      <anchorfile>structDevEvent.html</anchorfile>
      <anchor>a730b2a0c5274081df9e7b714190f5161</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int32_t</type>
      <name>in_days</name>
      <anchorfile>structDevEvent.html</anchorfile>
      <anchor>a17aca433948ba72facd6ed775dbd2708</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevHealth</name>
    <filename>structDevHealth.html</filename>
    <member kind="variable">
      <type>HealthSeed</type>
      <name>seed</name>
      <anchorfile>structDevHealth.html</anchorfile>
      <anchor>a6e347cb87da7fa0d821215b44f64a7ce</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const DevHourReading *</type>
      <name>hr_day</name>
      <anchorfile>structDevHealth.html</anchorfile>
      <anchor>ae7ccd7cae6c1ad60454c2c419982767b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>hr_day_count</name>
      <anchorfile>structDevHealth.html</anchorfile>
      <anchor>a370f27f47aa23b826aa6526167179598</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const DevHrvReading *</type>
      <name>hrv_log</name>
      <anchorfile>structDevHealth.html</anchorfile>
      <anchor>a6d0745e9d933a41b7cb07a5286b4bfe4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>hrv_count</name>
      <anchorfile>structDevHealth.html</anchorfile>
      <anchor>a77d9f433b09099616298934f4799eb79</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevHourReading</name>
    <filename>structDevHourReading.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>hour</name>
      <anchorfile>structDevHourReading.html</anchorfile>
      <anchor>a481f1d804904fd7e85b1b4270d9d6279</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>bpm</name>
      <anchorfile>structDevHourReading.html</anchorfile>
      <anchor>a41b83546cbfe7a884d68041dffd78c6c</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevHrvReading</name>
    <filename>structDevHrvReading.html</filename>
    <member kind="variable">
      <type>uint16_t</type>
      <name>minute</name>
      <anchorfile>structDevHrvReading.html</anchorfile>
      <anchor>a7c6e17512be67f4926b3b6cd041ff564</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>ms</name>
      <anchorfile>structDevHrvReading.html</anchorfile>
      <anchor>a18cccd3789ecf1672e5babceeaa591cb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>HrvState</type>
      <name>state</name>
      <anchorfile>structDevHrvReading.html</anchorfile>
      <anchor>a055160f46fe8f55622e7e9fc36b029ac</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>asleep</name>
      <anchorfile>structDevHrvReading.html</anchorfile>
      <anchor>a1399eb8035a3bf586ffdc75451a51357</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevPanel</name>
    <filename>structDevPanel.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>panel</name>
      <anchorfile>structDevPanel.html</anchorfile>
      <anchor>a587563eedf0ff3c5ffb8a86c4af52f0c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>size</name>
      <anchorfile>structDevPanel.html</anchorfile>
      <anchor>a5d5f57f75dd5b642190b1ffe9b4b9dce</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>skip</name>
      <anchorfile>structDevPanel.html</anchorfile>
      <anchor>a39b3941a0e7a197b8e0d5b5b8231b1e9</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevReadings</name>
    <filename>structDevReadings.html</filename>
    <member kind="variable">
      <type>uint16_t</type>
      <name>minute</name>
      <anchorfile>structDevReadings.html</anchorfile>
      <anchor>acbe4b2967ca2eaae485930435aab4c01</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>date</name>
      <anchorfile>structDevReadings.html</anchorfile>
      <anchor>a888ddc655ec4521bfc6034d8276ff825</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>store</name>
      <anchorfile>structDevReadings.html</anchorfile>
      <anchor>a19f191fe002fcf42d8a7847493b44b12</anchor>
      <arglist>[DEV_STORE_COUNT]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevReadingStrip</name>
    <filename>structDevReadingStrip.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>count</name>
      <anchorfile>structDevReadingStrip.html</anchorfile>
      <anchor>afbaea32663da9ee636ecc4c65361ee3a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>ReadingSlot</type>
      <name>slot</name>
      <anchorfile>structDevReadingStrip.html</anchorfile>
      <anchor>a76791c13d06a6722d7bd46faa5e7d865</anchor>
      <arglist>[READINGS_FACE_SLOTS]</arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>at_minute</name>
      <anchorfile>structDevReadingStrip.html</anchorfile>
      <anchor>a0ed22e55864f7e013727d91e1ea2f645</anchor>
      <arglist>[READINGS_FACE_SLOTS]</arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>in_days</name>
      <anchorfile>structDevReadingStrip.html</anchorfile>
      <anchor>ac8ae4538a3bf40ff3bd2544196f80c45</anchor>
      <arglist>[READINGS_FACE_SLOTS]</arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>icon</name>
      <anchorfile>structDevReadingStrip.html</anchorfile>
      <anchor>a65bbb538e2f1b43f3127efbcf1fd6812</anchor>
      <arglist>[READINGS_FACE_SLOTS]</arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>tint</name>
      <anchorfile>structDevReadingStrip.html</anchorfile>
      <anchor>a5f30cf4361683e62624d28f7186e1124</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>note</name>
      <anchorfile>structDevReadingStrip.html</anchorfile>
      <anchor>a5f5e49572430c2124260bb67e4cd11c9</anchor>
      <arglist>[READINGS_FACE_SLOTS][READINGS_NOTE_LEN]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevRun</name>
    <filename>structDevRun.html</filename>
    <member kind="variable">
      <type>uint16_t</type>
      <name>first</name>
      <anchorfile>structDevRun.html</anchorfile>
      <anchor>ad479035547b1f2b11a810838e404efdd</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>count</name>
      <anchorfile>structDevRun.html</anchorfile>
      <anchor>a90e08733136121a0792eb64f9e8267b6</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevSetting</name>
    <filename>structDevSetting.html</filename>
    <member kind="variable">
      <type>const uint32_t *</type>
      <name>key</name>
      <anchorfile>structDevSetting.html</anchorfile>
      <anchor>a35e9170c3b0d38cf2438e4713263bdcc</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>DevValueType</type>
      <name>type</name>
      <anchorfile>structDevSetting.html</anchorfile>
      <anchor>a2dd05a5ca53bdb72928c78a4b4427089</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int32_t</type>
      <name>number</name>
      <anchorfile>structDevSetting.html</anchorfile>
      <anchor>a469e593a7d2f7b6c8dbecd14fb2cfe5a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>text</name>
      <anchorfile>structDevSetting.html</anchorfile>
      <anchor>a5d8e1eead7f62f455af73dbfe6d28603</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevShot</name>
    <filename>structDevShot.html</filename>
    <member kind="variable">
      <type>int16_t</type>
      <name>temp</name>
      <anchorfile>structDevShot.html</anchorfile>
      <anchor>ab2b6ce3f1accb9c6755384132c4e8249</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>cond</name>
      <anchorfile>structDevShot.html</anchorfile>
      <anchor>a33f6181cb79b77d7b3a0f7d7c7891ab7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>hr</name>
      <anchorfile>structDevShot.html</anchorfile>
      <anchor>a61106f9c84b95b72b4da3cca2a312f74</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>steps</name>
      <anchorfile>structDevShot.html</anchorfile>
      <anchor>a2e288d0b1865a8bde030569b98274f60</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>battery</name>
      <anchorfile>structDevShot.html</anchorfile>
      <anchor>a071b035c65394ce86dc044d4aa3517bf</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>bluetooth</name>
      <anchorfile>structDevShot.html</anchorfile>
      <anchor>a36e1570c506bfeec9d9e8f527a4d1123</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>quiet_icon</name>
      <anchorfile>structDevShot.html</anchorfile>
      <anchor>a7fcd16cb2a5cb8d4c948f589352e0e70</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevStep</name>
    <filename>structDevStep.html</filename>
    <member kind="variable">
      <type>uint16_t</type>
      <name>first</name>
      <anchorfile>structDevStep.html</anchorfile>
      <anchor>a862b0f4735d2b015bbb8b28d8e6333f0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>count</name>
      <anchorfile>structDevStep.html</anchorfile>
      <anchor>a925706210d3c6d478c94c1abadbb8d08</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>layout</name>
      <anchorfile>structDevStep.html</anchorfile>
      <anchor>a2151d57fec4baa9aa9e7f0700af79ec1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>readings</name>
      <anchorfile>structDevStep.html</anchorfile>
      <anchor>a08349ba6b7109881a94fde80289d4032</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevSystem</name>
    <filename>structDevSystem.html</filename>
    <member kind="variable">
      <type>SystemSeed</type>
      <name>seed</name>
      <anchorfile>structDevSystem.html</anchorfile>
      <anchor>af39e334ef34260e737170bcbb594ba93</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int32_t</type>
      <name>alarm_in_min</name>
      <anchorfile>structDevSystem.html</anchorfile>
      <anchor>a0d1151f2e0de174370ed2c1dfd5d8ec0</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>DevVariant</name>
    <filename>structDevVariant.html</filename>
    <member kind="variable">
      <type>uint16_t</type>
      <name>first</name>
      <anchorfile>structDevVariant.html</anchorfile>
      <anchor>a5776765233846b4b798efd77e863bcd8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>count</name>
      <anchorfile>structDevVariant.html</anchorfile>
      <anchor>a0ea8cfee130138b764d48db1656d2671</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>id</name>
      <anchorfile>structDevVariant.html</anchorfile>
      <anchor>abdfcfc99dd4649fb64940bff9a95dd22</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>hooked</name>
      <anchorfile>structDevVariant.html</anchorfile>
      <anchor>a113fb16b5ff2e921387366b87b0a9a39</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>EngineSlot</name>
    <filename>structEngineSlot.html</filename>
    <member kind="variable">
      <type>GRect</type>
      <name>frame</name>
      <anchorfile>structEngineSlot.html</anchorfile>
      <anchor>a0cc398600007b0b9eafeb67ca50b9201</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>void(*)</type>
      <name>draw</name>
      <anchorfile>structEngineSlot.html</anchorfile>
      <anchor>a1b963e9e7f45ae3fdd2a683646ad1124</anchor>
      <arglist>(GContext *ctx, GRect bounds, const void *data)</arglist>
    </member>
    <member kind="variable">
      <type>const void *</type>
      <name>data</name>
      <anchorfile>structEngineSlot.html</anchorfile>
      <anchor>a42d96fd8327f37c24cb80e76386ecd45</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const Zone *</type>
      <name>zone</name>
      <anchorfile>structEngineSlot.html</anchorfile>
      <anchor>a69694269a011f100691b29354f0ca5c5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>void(*)</type>
      <name>text</name>
      <anchorfile>structEngineSlot.html</anchorfile>
      <anchor>a8a5ac19edbcc57bc74acebfa446f4180</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>tags</name>
      <anchorfile>structEngineSlot.html</anchorfile>
      <anchor>a4587109d787749d3787c2521ec404314</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>FontSlots</name>
    <filename>structFontSlots.html</filename>
    <member kind="variable">
      <type>void **</type>
      <name>handles</name>
      <anchorfile>structFontSlots.html</anchorfile>
      <anchor>afac089c41cbf3630803b0196b642c052</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t *</type>
      <name>states</name>
      <anchorfile>structFontSlots.html</anchorfile>
      <anchor>a108607742ea5763b94a195e067184c5e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>count</name>
      <anchorfile>structFontSlots.html</anchorfile>
      <anchor>ac8b4c11c8402208fa0c24b6f25e9c29a</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>GoalLatch</name>
    <filename>structGoalLatch.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>day</name>
      <anchorfile>structGoalLatch.html</anchorfile>
      <anchor>aa1fe6067f1e0c7bf2c4996a531502f97</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>below</name>
      <anchorfile>structGoalLatch.html</anchorfile>
      <anchor>afd53127cf3c70a6fcd39987e5fc05ccc</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>met</name>
      <anchorfile>structGoalLatch.html</anchorfile>
      <anchor>aec3f86af2a26b9286a93735151fc81e6</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HealthConfig</name>
    <filename>structHealthConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structHealthConfig.html</anchorfile>
      <anchor>a0d2006e2992c6532c1fab3102c8fda14</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart *</type>
      <name>hr_history</name>
      <anchorfile>structHealthConfig.html</anchorfile>
      <anchor>a96796ce0373e3d8bf3a20f4b92ee562a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart *</type>
      <name>step_history</name>
      <anchorfile>structHealthConfig.html</anchorfile>
      <anchor>a2b0766458c8fcb62af6708785123522e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart *</type>
      <name>hr_day</name>
      <anchorfile>structHealthConfig.html</anchorfile>
      <anchor>ac21b65af356c6ae70fa024719aeb5f1e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>sleep</name>
      <anchorfile>structHealthConfig.html</anchorfile>
      <anchor>abc0f98aaaeadd8c236d39a08d7deebcf</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>active</name>
      <anchorfile>structHealthConfig.html</anchorfile>
      <anchor>a843879d7b5ad5103735e75d662e3781b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>calories</name>
      <anchorfile>structHealthConfig.html</anchorfile>
      <anchor>af6cc7bfa1e1468a1568965065272ec3a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>distance</name>
      <anchorfile>structHealthConfig.html</anchorfile>
      <anchor>ae5c2a0cad22cbfae68a1dde16c9f822b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>HrvConfig</type>
      <name>hrv</name>
      <anchorfile>structHealthConfig.html</anchorfile>
      <anchor>aaa7c31797d73d9cff29d598e734a5b4c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>persist_key</name>
      <anchorfile>structHealthConfig.html</anchorfile>
      <anchor>a162f07256f08bd8dada6c12f6178cce0</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HealthPart</name>
    <filename>structHealthPart.html</filename>
    <member kind="variable">
      <type>void(*)</type>
      <name>start</name>
      <anchorfile>structHealthPart.html</anchorfile>
      <anchor>a12a4aadf15fcf1f24673a41edf301c31</anchor>
      <arglist>(const struct HealthConfig *cfg, const struct HealthSeed *seed)</arglist>
    </member>
    <member kind="variable">
      <type>void(*)</type>
      <name>heart_rate</name>
      <anchorfile>structHealthPart.html</anchorfile>
      <anchor>a915f5979b635dc500a0c39e012dd206e</anchor>
      <arglist>(int hr, bool from_event)</arglist>
    </member>
    <member kind="variable">
      <type>void(*)</type>
      <name>steps</name>
      <anchorfile>structHealthPart.html</anchorfile>
      <anchor>a9ff2638dccc449a741d6bd4f51436811</anchor>
      <arglist>(int steps)</arglist>
    </member>
    <member kind="variable">
      <type>void(*)</type>
      <name>poll</name>
      <anchorfile>structHealthPart.html</anchorfile>
      <anchor>adee53ec3450d3777577cfcc64641ddee</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable">
      <type>uint32_t(*)</type>
      <name>sum</name>
      <anchorfile>structHealthPart.html</anchorfile>
      <anchor>a6a8afb5813844f4108eeac487ef069fd</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HealthSaved</name>
    <filename>structHealthSaved.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>tag</name>
      <anchorfile>structHealthSaved.html</anchorfile>
      <anchor>aebdb6f4702918a9ec02f00d43c665fda</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>hr_history</name>
      <anchorfile>structHealthSaved.html</anchorfile>
      <anchor>a328aae865b39d96d9b4b1a3f812fd77a</anchor>
      <arglist>[HR_HISTORY_MINUTES]</arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>hr_last_min</name>
      <anchorfile>structHealthSaved.html</anchorfile>
      <anchor>a0c08244c197ab8cfa9544f175fdf7011</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HealthSeed</name>
    <filename>structHealthSeed.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>hr</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>a164c62c872f758f093f13bb1772e3cbe</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>steps</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>a192572a06658ca20b3f0f436379b0c05</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>calories</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>aa6696d59b0ddcf768b8fd291bbc14119</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>sleep_min</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>a8a4f5427747cc9c610f9a4d762f60e82</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>active_min</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>a8be3ae0a2c011bad8f9bec3c4328b687</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>distance_m</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>aa847d55e5639320abb08555d2507c30f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const uint8_t *</type>
      <name>hr_history</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>afd4cb3c261939fd333cfbd42c93ed85a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const uint16_t *</type>
      <name>step_hourly</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>a1ed293dabaee597deaed84e6448b0eb0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>step_hours</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>ae8ed84681436e54cc8f65a3270cea4e1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>hrv_ms</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>ab2c79c328b5052d7f80c63c19554fb0a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HrvLog *</type>
      <name>hrv_log</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>a9db1153f7855a60da1c483835e617b34</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HrDay *</type>
      <name>hr_day</name>
      <anchorfile>structHealthSeed.html</anchorfile>
      <anchor>afbd19a428a976ca092968a28be9b55bb</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HourLatch</name>
    <filename>structHourLatch.html</filename>
    <member kind="variable">
      <type>time_t</type>
      <name>last_start</name>
      <anchorfile>structHourLatch.html</anchorfile>
      <anchor>af42cb17bd6a6dfea7d7c95e87eb8f37a</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HrDay</name>
    <filename>structHrDay.html</filename>
    <member kind="variable">
      <type>HrHour</type>
      <name>hours</name>
      <anchorfile>structHrDay.html</anchorfile>
      <anchor>a76dfd4ae93e2e8456f39ff3e4696a551</anchor>
      <arglist>[HR_DAY_HOURS]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HrHour</name>
    <filename>structHrHour.html</filename>
    <member kind="variable">
      <type>uint16_t</type>
      <name>sum</name>
      <anchorfile>structHrHour.html</anchorfile>
      <anchor>ae7c30238cdf33fbe7bd2a71e969073d4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>count</name>
      <anchorfile>structHrHour.html</anchorfile>
      <anchor>a79afcfd92db39ce28cd2403870d003c2</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>low</name>
      <anchorfile>structHrHour.html</anchorfile>
      <anchor>acc0ce007509ea40c9fe818e314e29a82</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>high</name>
      <anchorfile>structHrHour.html</anchorfile>
      <anchor>a480f4555048bcc612e1fa22e6e15bd25</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HrvBurst</name>
    <filename>structHrvBurst.html</filename>
    <member kind="variable">
      <type>uint32_t</type>
      <name>at_sec</name>
      <anchorfile>structHrvBurst.html</anchorfile>
      <anchor>a0b575b957833471898c947e909993977</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>ms</name>
      <anchorfile>structHrvBurst.html</anchorfile>
      <anchor>a6df7af8a3ad719c38288e1fa90284cc7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>score</name>
      <anchorfile>structHrvBurst.html</anchorfile>
      <anchor>a7f41783d828f1c3a38b165b18d9359a3</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>steps</name>
      <anchorfile>structHrvBurst.html</anchorfile>
      <anchor>a5348549429b22c79d0609ea689c271a3</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>state</name>
      <anchorfile>structHrvBurst.html</anchorfile>
      <anchor>a58ee6dd37207c2516a9f4d30b907c13a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>kept</name>
      <anchorfile>structHrvBurst.html</anchorfile>
      <anchor>ad59f10883d3d332aef745fcf2436ddb8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>gaps</name>
      <anchorfile>structHrvBurst.html</anchorfile>
      <anchor>a85f277ac10b1ac6c9ee0b90907759f15</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>counted</name>
      <anchorfile>structHrvBurst.html</anchorfile>
      <anchor>a4d29b6ad9315ce792bb2c02fc5ca8c2d</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HrvConfig</name>
    <filename>structHrvConfig.html</filename>
    <member kind="variable">
      <type>uint16_t</type>
      <name>period_sec</name>
      <anchorfile>structHrvConfig.html</anchorfile>
      <anchor>a013d919c1ffdf1aceb6fbc3fe52d54ab</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>still_mg</name>
      <anchorfile>structHrvConfig.html</anchorfile>
      <anchor>a5efcd95e4b99107b572d638910c350d1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>walk_steps</name>
      <anchorfile>structHrvConfig.html</anchorfile>
      <anchor>a3641ae8a7984af3e8d5a8581edb4a08d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>settle_gaps</name>
      <anchorfile>structHrvConfig.html</anchorfile>
      <anchor>a46d5517ab24cae5baed36f08b9509c56</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>HrvCount</type>
      <name>count</name>
      <anchorfile>structHrvConfig.html</anchorfile>
      <anchor>a717e8a4e1c7df73262e871d013e28c3e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>keep_all</name>
      <anchorfile>structHrvConfig.html</anchorfile>
      <anchor>a94540f67583c8789dc5b8435a31899d0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>live_redraw</name>
      <anchorfile>structHrvConfig.html</anchorfile>
      <anchor>ab2a96dcc32039c7e33ac7e5b7d953a35</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>persist_key</name>
      <anchorfile>structHrvConfig.html</anchorfile>
      <anchor>ae0397bf61c40b7d70493219dadc9b0d8</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HrvLog</name>
    <filename>structHrvLog.html</filename>
    <member kind="variable">
      <type>uint32_t</type>
      <name>at_min</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>a898e4d69bd130a381d7e5b2a27704d93</anchor>
      <arglist>[HRV_LOG_SLOTS]</arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>state_at_min</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>a132744d928d35ad4e74aff4a8c128ce1</anchor>
      <arglist>[HRV_STATE_COUNT]</arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>night_last_min</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>a3d1963f976288c425e3091b7ea680ae1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int32_t</type>
      <name>today</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>a55a17799c1b88a50a3c0ae498d46bbe7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>hour_sum</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>a6c4b08a197ab3fa859726fbce53e9e32</anchor>
      <arglist>[HRV_LOG_HOURS]</arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>night_sum</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>a8358c0a25ef95a20bb12a3c777f632bf</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>ms</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>aa95148fd04e627a8fe481a0ddd983721</anchor>
      <arglist>[HRV_LOG_SLOTS]</arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>flags</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>a9f7a5f58d53427cce901584c8e4ae8af</anchor>
      <arglist>[HRV_LOG_SLOTS]</arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>hour_count</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>a9997f5a57d71177899bb1d516cbf3bc9</anchor>
      <arglist>[HRV_LOG_HOURS]</arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>state_ms</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>a9988535882d653682cec76de29ac25e5</anchor>
      <arglist>[HRV_STATE_COUNT]</arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>night_count</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>a7b458c2b7c1198060bdee317fc595b8e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>head</name>
      <anchorfile>structHrvLog.html</anchorfile>
      <anchor>aa75f1f8b1b62fa4fa8255bcd675a84ca</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HrvMotion</name>
    <filename>structHrvMotion.html</filename>
    <member kind="variable">
      <type>int16_t</type>
      <name>last_x</name>
      <anchorfile>structHrvMotion.html</anchorfile>
      <anchor>a41c7172c7306a847903028be8a6c1fea</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>last_y</name>
      <anchorfile>structHrvMotion.html</anchorfile>
      <anchor>a6e5f5c3c8c361ee8cf0f65cdc3d19be3</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>last_z</name>
      <anchorfile>structHrvMotion.html</anchorfile>
      <anchor>af87e0721177b9e093cc6c190baabec62</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>primed</name>
      <anchorfile>structHrvMotion.html</anchorfile>
      <anchor>ad8bc1316b2adb8e66b7c078b6911737f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>sum</name>
      <anchorfile>structHrvMotion.html</anchorfile>
      <anchor>a81caf58201cd5b6e599cbb3b628e12ae</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>samples</name>
      <anchorfile>structHrvMotion.html</anchorfile>
      <anchor>a96262039c2c01aaf5903a94e72eebed8</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HrvRun</name>
    <filename>structHrvRun.html</filename>
    <member kind="variable">
      <type>uint16_t</type>
      <name>last_ms</name>
      <anchorfile>structHrvRun.html</anchorfile>
      <anchor>ab97d22d055ef0b60e635d6dc9b4054ec</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>diffs</name>
      <anchorfile>structHrvRun.html</anchorfile>
      <anchor>abecaa11823f37d0a00f94eb998531779</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>sum_sq</name>
      <anchorfile>structHrvRun.html</anchorfile>
      <anchor>a28c5a2fd3af6e8aa44b548948457e89a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>last_at</name>
      <anchorfile>structHrvRun.html</anchorfile>
      <anchor>ad9b69963930bf29a2ee1ba9aaacb171d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>finished_diffs</name>
      <anchorfile>structHrvRun.html</anchorfile>
      <anchor>ac6cfd6e43f145c2428061b7ed8141d9e</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HrvSaved</name>
    <filename>structHrvSaved.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>tag</name>
      <anchorfile>structHrvSaved.html</anchorfile>
      <anchor>ad558b727e15dd18b15f8a0edad9af7a8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>pad</name>
      <anchorfile>structHrvSaved.html</anchorfile>
      <anchor>a5e1ed03113c7b90fb66b52e22318925d</anchor>
      <arglist>[3]</arglist>
    </member>
    <member kind="variable">
      <type>HrvLog</type>
      <name>log</name>
      <anchorfile>structHrvSaved.html</anchorfile>
      <anchor>a0724c369de7401a1acd54d5d05f67e52</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>HrvSettings</name>
    <filename>structHrvSettings.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>count</name>
      <anchorfile>structHrvSettings.html</anchorfile>
      <anchor>a4a5fec028f6ad90f01dd386c784dea0c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>still</name>
      <anchorfile>structHrvSettings.html</anchorfile>
      <anchor>aacfee0ded87db8baf9db1e32930ab596</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>walk</name>
      <anchorfile>structHrvSettings.html</anchorfile>
      <anchor>a2a506e9b5efcb37b641e2675ae379e31</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>settle</name>
      <anchorfile>structHrvSettings.html</anchorfile>
      <anchor>a2949817fc694bfaffb60d272990f6f3a</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>IconEntry</name>
    <filename>structIconEntry.html</filename>
    <member kind="variable">
      <type>uint32_t</type>
      <name>res</name>
      <anchorfile>structIconEntry.html</anchorfile>
      <anchor>afbac9a3396568064669ee57bbeb0b533</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>GBitmap *</type>
      <name>bmp</name>
      <anchorfile>structIconEntry.html</anchorfile>
      <anchor>afe492534dca5b03d015294388fe33d3e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>IconMargins</type>
      <name>margin</name>
      <anchorfile>structIconEntry.html</anchorfile>
      <anchor>a28ec4407002560f82c3199726fbc4d56</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>GColor</type>
      <name>tint</name>
      <anchorfile>structIconEntry.html</anchorfile>
      <anchor>aff9ed05ce2b092a889acb2cfdb5a3149</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>tinted</name>
      <anchorfile>structIconEntry.html</anchorfile>
      <anchor>a7b9da71f47b947747679cd8eb52290bb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>used</name>
      <anchorfile>structIconEntry.html</anchorfile>
      <anchor>a11d272fabe3a08b5ab94b0190abc098a</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>IconMargins</name>
    <filename>structIconMargins.html</filename>
    <member kind="variable">
      <type>int8_t</type>
      <name>n</name>
      <anchorfile>structIconMargins.html</anchorfile>
      <anchor>a5b847402c47da2a5c68015b168b6f095</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int8_t</type>
      <name>e</name>
      <anchorfile>structIconMargins.html</anchorfile>
      <anchor>a1a468355cf81853b147b86eb299ca9d6</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int8_t</type>
      <name>s</name>
      <anchorfile>structIconMargins.html</anchorfile>
      <anchor>ac096607bc2480aecff0caa913c973da6</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int8_t</type>
      <name>w</name>
      <anchorfile>structIconMargins.html</anchorfile>
      <anchor>a6009de65228c00ea94faf8a265d22337</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>LinkState</name>
    <filename>structLinkState.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>connected</name>
      <anchorfile>structLinkState.html</anchorfile>
      <anchor>a1e23f35e88c771bf6c15b7af729f4997</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>seeded</name>
      <anchorfile>structLinkState.html</anchorfile>
      <anchor>a1897bf6317866c03d247834e9826dbee</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>LocationConfig</name>
    <filename>structLocationConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structLocationConfig.html</anchorfile>
      <anchor>a83c6b320e75bb7bed8f72b441b063e33</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>persist_key</name>
      <anchorfile>structLocationConfig.html</anchorfile>
      <anchor>a4ba08972332cc0893b16546ee64ff001</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>LocationSeed</name>
    <filename>structLocationSeed.html</filename>
    <member kind="variable">
      <type>const char *</type>
      <name>lat</name>
      <anchorfile>structLocationSeed.html</anchorfile>
      <anchor>a58307502423dcd0ab844df491022d3a5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>lon</name>
      <anchorfile>structLocationSeed.html</anchorfile>
      <anchor>a525f72325d8cad6c0317e6b0d4ce469f</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>LongText</name>
    <filename>structLongText.html</filename>
    <member kind="variable">
      <type>uint32_t</type>
      <name>key</name>
      <anchorfile>structLongText.html</anchorfile>
      <anchor>a8d99ef64df01d6a26dbda5ef9ea308b3</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>cap</name>
      <anchorfile>structLongText.html</anchorfile>
      <anchor>a55b8504dbcb0559adbd4e276b0d49111</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>LongTextProvider</type>
      <name>provider</name>
      <anchorfile>structLongText.html</anchorfile>
      <anchor>aa86043ffc653ec3868c881a619fbf30a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>LongTextReceiver</type>
      <name>receiver</name>
      <anchorfile>structLongText.html</anchorfile>
      <anchor>a3ebf30e2f834b405a95d18a57ae32f10</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>MomentParts</name>
    <filename>structMomentParts.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>year</name>
      <anchorfile>structMomentParts.html</anchorfile>
      <anchor>ab36b9740732d22d8c38d77defb5c787c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>yday</name>
      <anchorfile>structMomentParts.html</anchorfile>
      <anchor>aa65d95e13b498fd7377c41858199d947</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>hour</name>
      <anchorfile>structMomentParts.html</anchorfile>
      <anchor>a1a20d6d06052e8332b6f7c53ed3eba8b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>minute</name>
      <anchorfile>structMomentParts.html</anchorfile>
      <anchor>a6ce3f0393f4441aa0e11b44cdc7868bf</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>MusicConfig</name>
    <filename>structMusicConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structMusicConfig.html</anchorfile>
      <anchor>a636a310038ea4387959c0dd3be233cc8</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>MusicSeed</name>
    <filename>structMusicSeed.html</filename>
    <member kind="variable">
      <type>const char *</type>
      <name>title</name>
      <anchorfile>structMusicSeed.html</anchorfile>
      <anchor>a3af3b5747a6be4137b9539836a1ee61a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>artist</name>
      <anchorfile>structMusicSeed.html</anchorfile>
      <anchor>a4723f047d981cabde8f045172453d66b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>playing</name>
      <anchorfile>structMusicSeed.html</anchorfile>
      <anchor>a1ea9e553344167fdd6541de050a2400c</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>MusicTrack</name>
    <filename>structMusicTrack.html</filename>
    <member kind="variable">
      <type>char</type>
      <name>title</name>
      <anchorfile>structMusicTrack.html</anchorfile>
      <anchor>a583668c50deecc86873ee1e656d27055</anchor>
      <arglist>[MUSIC_TEXT_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>artist</name>
      <anchorfile>structMusicTrack.html</anchorfile>
      <anchor>a29074906d638e30c2c9d76034e9d2fa4</anchor>
      <arglist>[MUSIC_TEXT_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>playing</name>
      <anchorfile>structMusicTrack.html</anchorfile>
      <anchor>aac9bdcbbd4c48e417f15e08049eb211d</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>OutboxJob</name>
    <filename>structOutboxJob.html</filename>
    <member kind="variable">
      <type>OutboxKind</type>
      <name>kind</name>
      <anchorfile>structOutboxJob.html</anchorfile>
      <anchor>aa20c6b821810cd0c7e429d39ab384177</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>retries_left</name>
      <anchorfile>structOutboxJob.html</anchorfile>
      <anchor>afc8ab2079aa15d2838ffd546d0e08dbf</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>OutboxQueue</name>
    <filename>structOutboxQueue.html</filename>
    <member kind="variable">
      <type>OutboxJob</type>
      <name>queue</name>
      <anchorfile>structOutboxQueue.html</anchorfile>
      <anchor>a141b8e118c59b9bc0ca098764a31e621</anchor>
      <arglist>[OUTBOX_QUEUE_MAX]</arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>queue_len</name>
      <anchorfile>structOutboxQueue.html</anchorfile>
      <anchor>ab70b090f98cb6d8312839fab6df2e760</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>OutboxJob</type>
      <name>failed</name>
      <anchorfile>structOutboxQueue.html</anchorfile>
      <anchor>a92e6621d86ce15a0c8b267ccfbd104ad</anchor>
      <arglist>[OUTBOX_QUEUE_MAX]</arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>failed_len</name>
      <anchorfile>structOutboxQueue.html</anchorfile>
      <anchor>a8e19a14422d45c421b65bb40f9c1241f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>OutboxJob</type>
      <name>inflight</name>
      <anchorfile>structOutboxQueue.html</anchorfile>
      <anchor>a862c21cc48afbee03d844a6d56a404f0</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>PackedIcon</name>
    <filename>structPackedIcon.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>width</name>
      <anchorfile>structPackedIcon.html</anchorfile>
      <anchor>abe0348d13dc6f932ba5b60960a422f68</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>height</name>
      <anchorfile>structPackedIcon.html</anchorfile>
      <anchor>ada4a6f5a0c9723076514d3b0b7469e32</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>row</name>
      <anchorfile>structPackedIcon.html</anchorfile>
      <anchor>a36840c3951b24bc1ff11b5ed23a3dcd4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>start</name>
      <anchorfile>structPackedIcon.html</anchorfile>
      <anchor>a9764a9a7c3c8414f5ef127067849db20</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>PaintArea</name>
    <filename>structPaintArea.html</filename>
    <member kind="variable">
      <type>int16_t</type>
      <name>x</name>
      <anchorfile>structPaintArea.html</anchorfile>
      <anchor>aba949a1c8b11e0f9b1c295473f69a79d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>y</name>
      <anchorfile>structPaintArea.html</anchorfile>
      <anchor>a7caa1fe8598aeeeb6eb9a1136a2f76ff</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>w</name>
      <anchorfile>structPaintArea.html</anchorfile>
      <anchor>adc8a5ffb60b11d16d66559d97433c5bb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>h</name>
      <anchorfile>structPaintArea.html</anchorfile>
      <anchor>a7f324d8daa68e12a6abe013e93846b9a</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>PhoneConfig</name>
    <filename>structPhoneConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structPhoneConfig.html</anchorfile>
      <anchor>adb4652349b381a696e385de7d05928c9</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>PhoneSeed</name>
    <filename>structPhoneSeed.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>battery</name>
      <anchorfile>structPhoneSeed.html</anchorfile>
      <anchor>a89def13debe62b82f2e4843a1b3cf63e</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>PluginSourceSettings</name>
    <filename>structPluginSourceSettings.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>version</name>
      <anchorfile>structPluginSourceSettings.html</anchorfile>
      <anchor>a409a10e68ff84095c7161fca52377e1c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>weather</name>
      <anchorfile>structPluginSourceSettings.html</anchorfile>
      <anchor>a2b47841bbff1c8c327755fcc07dc4fd4</anchor>
      <arglist>[PLUGIN_SOURCE_WEATHER_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>reserved</name>
      <anchorfile>structPluginSourceSettings.html</anchorfile>
      <anchor>aa6826154ab3ccfac7ea46ace9d8dbafe</anchor>
      <arglist>[PLUGIN_SOURCE_RESERVED_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>panels</name>
      <anchorfile>structPluginSourceSettings.html</anchorfile>
      <anchor>a25410934b2bda68a9694ac3e27af02bc</anchor>
      <arglist>[PLUGIN_SOURCE_PANELS_LEN]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>QuoteBlob</name>
    <filename>structQuoteBlob.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>tag</name>
      <anchorfile>structQuoteBlob.html</anchorfile>
      <anchor>ac6de9d2b82a95638bbe342f1ab2b1301</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>StockStrip</type>
      <name>strip</name>
      <anchorfile>structQuoteBlob.html</anchorfile>
      <anchor>a22df3990e1a69fc0bbba951a1d59c3fe</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>last_sync</name>
      <anchorfile>structQuoteBlob.html</anchorfile>
      <anchor>a744c4f98e99f4488f8e150a30ba0a6b6</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>QuoteKind</name>
    <filename>structQuoteKind.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>tag</name>
      <anchorfile>structQuoteKind.html</anchorfile>
      <anchor>af732d5393657b0a1d638631a88dfe8c1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>has_places</name>
      <anchorfile>structQuoteKind.html</anchorfile>
      <anchor>ad8d24e3f743e58a0ab8602496d1adf7c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>first_ms</name>
      <anchorfile>structQuoteKind.html</anchorfile>
      <anchor>a5b44efc0a3b66f0bd77708aeff55d7b8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>void(*)</type>
      <name>request</name>
      <anchorfile>structQuoteKind.html</anchorfile>
      <anchor>acebe5387ee493ef87afc1f4ee23e2574</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable">
      <type>void(*)</type>
      <name>release</name>
      <anchorfile>structQuoteKind.html</anchorfile>
      <anchor>a9fe1528d5972a83d35e4675249596fe7</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>QuoteStore</name>
    <filename>structQuoteStore.html</filename>
    <member kind="variable">
      <type>const QuoteKind *</type>
      <name>kind</name>
      <anchorfile>structQuoteStore.html</anchorfile>
      <anchor>ad287f2ba03dc6fb5eb737d47f83ec2f0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>QuoteBlob</type>
      <name>blob</name>
      <anchorfile>structQuoteStore.html</anchorfile>
      <anchor>af873d5ea1990b3f62c058b0cc024a40a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>void(*)</type>
      <name>cb</name>
      <anchorfile>structQuoteStore.html</anchorfile>
      <anchor>ad8d740fd754ae755c5475a7f8e5ab079</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable">
      <type>StoreFetch</type>
      <name>fetch</name>
      <anchorfile>structQuoteStore.html</anchorfile>
      <anchor>ac6970c2c6aaee6a671d4865264a62e5c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>persist_key</name>
      <anchorfile>structQuoteStore.html</anchorfile>
      <anchor>a9372791399c027b62fc4fb4bc522d71e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>saved_sum</name>
      <anchorfile>structQuoteStore.html</anchorfile>
      <anchor>a2b852b7752050433275ae12ad2c2edaf</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>RaiseLook</name>
    <filename>structRaiseLook.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>looking</name>
      <anchorfile>structRaiseLook.html</anchorfile>
      <anchor>afcccdd46d13e506b7c8bd0f57e341720</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>held</name>
      <anchorfile>structRaiseLook.html</anchorfile>
      <anchor>ab6620b480d1fa3f91a1855bd694491d4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>hold</name>
      <anchorfile>structRaiseLook.html</anchorfile>
      <anchor>a0ccbc97a0c4bb6f70fb5571f74105ff4</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>ReadingIcon</name>
    <filename>structReadingIcon.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>slot</name>
      <anchorfile>structReadingIcon.html</anchorfile>
      <anchor>a916ce8bd60aa10e5082985bfdf0c7b74</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>tint</name>
      <anchorfile>structReadingIcon.html</anchorfile>
      <anchor>ac7829f492f496f2ed68b0b37610b7ca7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>clear</name>
      <anchorfile>structReadingIcon.html</anchorfile>
      <anchor>aaafac859e3c996f7a58ea2474dbcabc4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>WireBitmap</type>
      <name>bitmap</name>
      <anchorfile>structReadingIcon.html</anchorfile>
      <anchor>a65959ebccd56a66c9d7a60fd6bd58a60</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>ReadingsConfig</name>
    <filename>structReadingsConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structReadingsConfig.html</anchorfile>
      <anchor>a2919229e03cae7253e28c0793aa04fd1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>mask</name>
      <anchorfile>structReadingsConfig.html</anchorfile>
      <anchor>ac7cafb8d6590c7426df5b3649f9ed22b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>GSize</type>
      <name>icon_size</name>
      <anchorfile>structReadingsConfig.html</anchorfile>
      <anchor>ac75040cef46638bb6178186655df5622</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>iconless</name>
      <anchorfile>structReadingsConfig.html</anchorfile>
      <anchor>a2756cb47cb6a2ea1fd6a9c9a449ad1aa</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>ReadingsField</name>
    <filename>structReadingsField.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>slot</name>
      <anchorfile>structReadingsField.html</anchorfile>
      <anchor>aee7f775ab758603e256080c57269f40a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>kind</name>
      <anchorfile>structReadingsField.html</anchorfile>
      <anchor>a3619cefd87c9ffcff190bc2981b62bae</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>value</name>
      <anchorfile>structReadingsField.html</anchorfile>
      <anchor>a5f82e63d3e878cf4c08bb610e67a079c</anchor>
      <arglist>[READINGS_FIELD_VALUE_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>unit</name>
      <anchorfile>structReadingsField.html</anchorfile>
      <anchor>a758c9f2b19f3e218f6100a4f47c9a968</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>gauge</name>
      <anchorfile>structReadingsField.html</anchorfile>
      <anchor>aeb998ff2588e824a0f7d3b59f514d4d4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>of_line</name>
      <anchorfile>structReadingsField.html</anchorfile>
      <anchor>a513390cb288c8c59da2f1106b6da1b0f</anchor>
      <arglist>[READINGS_NOTE_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>word</name>
      <anchorfile>structReadingsField.html</anchorfile>
      <anchor>a9093940065e1d435b3757441a87643ca</anchor>
      <arglist>[READINGS_NOTE_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>label</name>
      <anchorfile>structReadingsField.html</anchorfile>
      <anchor>ad223691dba66c68828f495460010b54a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>name</name>
      <anchorfile>structReadingsField.html</anchorfile>
      <anchor>a6004a702ae60a07cc8a7bc9db5a736ea</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>ReadingSlot</name>
    <filename>structReadingSlot.html</filename>
    <member kind="variable">
      <type>int32_t</type>
      <name>epoch</name>
      <anchorfile>structReadingSlot.html</anchorfile>
      <anchor>a0e7c032000ed2bc0f2c4796ee1c48bd6</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>kind</name>
      <anchorfile>structReadingSlot.html</anchorfile>
      <anchor>aac7113e237a84e3534347f8191694405</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>gauge</name>
      <anchorfile>structReadingSlot.html</anchorfile>
      <anchor>a3d9bb8e0d5d30d2bcb5ec547025f74e5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>name</name>
      <anchorfile>structReadingSlot.html</anchorfile>
      <anchor>a731e9ba7e717b0e5adf1f52389726fbc</anchor>
      <arglist>[READINGS_NAME_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>label</name>
      <anchorfile>structReadingSlot.html</anchorfile>
      <anchor>aff59c83aa3fbea5705e35ca138730b15</anchor>
      <arglist>[READINGS_LABEL_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>value</name>
      <anchorfile>structReadingSlot.html</anchorfile>
      <anchor>acfce265beeece5fecf5ae356cc727ffe</anchor>
      <arglist>[READINGS_VALUE_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>unit</name>
      <anchorfile>structReadingSlot.html</anchorfile>
      <anchor>a671ef6690d31e30d6102bb6cb71224a2</anchor>
      <arglist>[READINGS_UNIT_LEN]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>ReadingsPanelPlace</name>
    <filename>structReadingsPanelPlace.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>fields</name>
      <anchorfile>structReadingsPanelPlace.html</anchorfile>
      <anchor>a223327dc3aec667e19d12221134648e0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>complication</name>
      <anchorfile>structReadingsPanelPlace.html</anchorfile>
      <anchor>ab22a6bbcf664345a95d545e99573153b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>first_slot</name>
      <anchorfile>structReadingsPanelPlace.html</anchorfile>
      <anchor>af85639c25a7b1011782c11b703b0934b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>style</name>
      <anchorfile>structReadingsPanelPlace.html</anchorfile>
      <anchor>ad9adeb0bcb3d7a94c04e875b5fbb3dbd</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>header</name>
      <anchorfile>structReadingsPanelPlace.html</anchorfile>
      <anchor>ab4193f7333868e9e983908b2d30718c8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>colours</name>
      <anchorfile>structReadingsPanelPlace.html</anchorfile>
      <anchor>a9a24b67d819c6c7e5ff987dd7c37e7c2</anchor>
      <arglist>[READINGS_COLOURS]</arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>bordered</name>
      <anchorfile>structReadingsPanelPlace.html</anchorfile>
      <anchor>a8afcf683e479e993b41f11070a905863</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>ReadingsPanels</name>
    <filename>structReadingsPanels.html</filename>
    <member kind="variable">
      <type>ReadingsPanelPlace</type>
      <name>panel</name>
      <anchorfile>structReadingsPanels.html</anchorfile>
      <anchor>a7f5227e355b3fbd5ffed91ef0d5feba1</anchor>
      <arglist>[READINGS_PANELS_MAX]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>ReadingsPanelSlots</name>
    <filename>structReadingsPanelSlots.html</filename>
    <member kind="variable">
      <type>uint16_t</type>
      <name>mask</name>
      <anchorfile>structReadingsPanelSlots.html</anchorfile>
      <anchor>a2378229417796713a403721b1e0100e9</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>icons</name>
      <anchorfile>structReadingsPanelSlots.html</anchorfile>
      <anchor>a9374419d6d34ea471fdbc750b20c834f</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>ReadingsSeed</name>
    <filename>structReadingsSeed.html</filename>
    <member kind="variable">
      <type>const ReadingSlot *</type>
      <name>slots</name>
      <anchorfile>structReadingsSeed.html</anchorfile>
      <anchor>ae415d6a2b43050bd667697ee09375ed7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>count</name>
      <anchorfile>structReadingsSeed.html</anchorfile>
      <anchor>ad36d5788f1ee3fd6456ea5b1e63df9e0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>icon_resource</name>
      <anchorfile>structReadingsSeed.html</anchorfile>
      <anchor>af1e0b3569eb0cbd24f3738b1f740607e</anchor>
      <arglist>[READINGS_FACE_SLOTS]</arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>icon_tint</name>
      <anchorfile>structReadingsSeed.html</anchorfile>
      <anchor>a350f4fe6068069e5fe7f873e6b6a460d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char(*</type>
      <name>notes</name>
      <anchorfile>structReadingsSeed.html</anchorfile>
      <anchor>abc3324132a9700891ec91d49c8a89448</anchor>
      <arglist>)[READINGS_NOTE_LEN]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>RingCover</name>
    <filename>structRingCover.html</filename>
    <member kind="variable">
      <type>int16_t</type>
      <name>x</name>
      <anchorfile>structRingCover.html</anchorfile>
      <anchor>a52f5a50b3d55b6dd22a39a4aef182cb1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>y</name>
      <anchorfile>structRingCover.html</anchorfile>
      <anchor>aeb850cbec5829c33792c4055823e2f12</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>w</name>
      <anchorfile>structRingCover.html</anchorfile>
      <anchor>aa524ca516ea611ecc452c4e849888584</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>h</name>
      <anchorfile>structRingCover.html</anchorfile>
      <anchor>a96f8e690a80ef45a1672b81b61f93e69</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t *</type>
      <name>cover</name>
      <anchorfile>structRingCover.html</anchorfile>
      <anchor>adee9eb1c3f2aee945e3abc0d0bb84dac</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>RingLetter</name>
    <filename>structRingLetter.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>advance</name>
      <anchorfile>structRingLetter.html</anchorfile>
      <anchor>a8f556c98ca34bb0a0b68218385fee5c8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>outlines</name>
      <anchorfile>structRingLetter.html</anchorfile>
      <anchor>a39808a9fe615cdc41eba7ed6bc801ac4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const uint8_t *</type>
      <name>counts</name>
      <anchorfile>structRingLetter.html</anchorfile>
      <anchor>a355604e4b8d7101781c8162c9625d2ba</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const uint8_t *</type>
      <name>points</name>
      <anchorfile>structRingLetter.html</anchorfile>
      <anchor>abe8878adcffa91eb555c194e04eca78f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>total</name>
      <anchorfile>structRingLetter.html</anchorfile>
      <anchor>a6a52a6aa6b1ced737eba3eb11fc620cc</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>RingPlace</name>
    <filename>structRingPlace.html</filename>
    <member kind="variable">
      <type>int16_t</type>
      <name>degrees</name>
      <anchorfile>structRingPlace.html</anchorfile>
      <anchor>a344e456a8a4328a3c34a3ee0758f7574</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>radius</name>
      <anchorfile>structRingPlace.html</anchorfile>
      <anchor>abd135c04eae705ba173beff7a828b750</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>size</name>
      <anchorfile>structRingPlace.html</anchorfile>
      <anchor>a7c6935b8663fd65fc507abb116ec717f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>bold</name>
      <anchorfile>structRingPlace.html</anchorfile>
      <anchor>a1cfa4e069c48a98527700ea54af13eb1</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>RingPoint</name>
    <filename>structRingPoint.html</filename>
    <member kind="variable">
      <type>int16_t</type>
      <name>x</name>
      <anchorfile>structRingPoint.html</anchorfile>
      <anchor>a0af02ffe74a4b1d9dcf84593108b6705</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>y</name>
      <anchorfile>structRingPoint.html</anchorfile>
      <anchor>a74454d215b4c75aa8b658ee64442f464</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>RingSpot</name>
    <filename>structRingSpot.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>x</name>
      <anchorfile>structRingSpot.html</anchorfile>
      <anchor>ae5af60a6b098ee4a06670d64010efc45</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>y</name>
      <anchorfile>structRingSpot.html</anchorfile>
      <anchor>a36619c05e54d5f082ed5414a9abc04e3</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int32_t</type>
      <name>up_x</name>
      <anchorfile>structRingSpot.html</anchorfile>
      <anchor>ac50ee50c727ce85d8cdc9cf6edafb015</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int32_t</type>
      <name>up_y</name>
      <anchorfile>structRingSpot.html</anchorfile>
      <anchor>adcb292cce5e8443b6031a1a5f0437845</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>size</name>
      <anchorfile>structRingSpot.html</anchorfile>
      <anchor>a5916b33746aaeb974325d3e309d6a49a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>cap</name>
      <anchorfile>structRingSpot.html</anchorfile>
      <anchor>aefe1923097d5d2bfb3193320580a12ac</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>RingWord</name>
    <filename>structRingWord.html</filename>
    <member kind="variable">
      <type>char</type>
      <name>text</name>
      <anchorfile>structRingWord.html</anchorfile>
      <anchor>a73d3771dcda96f11431a02ff58932d97</anchor>
      <arglist>[RING_TEXT_MAX]</arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>letters</name>
      <anchorfile>structRingWord.html</anchorfile>
      <anchor>a81a315481f170e96d54694b9a1f6e0be</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>RingPlace</type>
      <name>place</name>
      <anchorfile>structRingWord.html</anchorfile>
      <anchor>a083a3d359c0049ace7a619682f2cd0c4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>GRect</type>
      <name>box</name>
      <anchorfile>structRingWord.html</anchorfile>
      <anchor>a911c04e6405b5409cb563fd4e87b04dd</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t *</type>
      <name>cover</name>
      <anchorfile>structRingWord.html</anchorfile>
      <anchor>a3cff58adc9745235a25119e1e7299ff0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>units</name>
      <anchorfile>structRingWord.html</anchorfile>
      <anchor>a81fc7d521faee5f8144f7eb77c605bb8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>made</name>
      <anchorfile>structRingWord.html</anchorfile>
      <anchor>ab7d841ed9c79b71cafb75eeef1e77158</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>wait</name>
      <anchorfile>structRingWord.html</anchorfile>
      <anchor>a900ba3b3b02dc16d829cde73f4126191</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>RoleSchedule</name>
    <filename>structRoleSchedule.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>mode</name>
      <anchorfile>structRoleSchedule.html</anchorfile>
      <anchor>afdfd46579b31aeb0fe01dc11ba81a545</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>start</name>
      <anchorfile>structRoleSchedule.html</anchorfile>
      <anchor>aa75c0f16cb52ceb39c3708dc354c9f2b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>end</name>
      <anchorfile>structRoleSchedule.html</anchorfile>
      <anchor>ac0688c723518fd0c41beb6847bce0804</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>ScreenCopy</name>
    <filename>structScreenCopy.html</filename>
    <member kind="variable">
      <type>uint8_t *</type>
      <name>runs</name>
      <anchorfile>structScreenCopy.html</anchorfile>
      <anchor>adddd197b4f3e5941948ffd20bbebf2ba</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>no_room</name>
      <anchorfile>structScreenCopy.html</anchorfile>
      <anchor>ac61a767a82b60b011b271f33eb938bfc</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>SettingField</name>
    <filename>structSettingField.html</filename>
    <member kind="variable">
      <type>SettingId</type>
      <name>id</name>
      <anchorfile>structSettingField.html</anchorfile>
      <anchor>aec798b7f3491ac6acec2d2188063e15b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const uint32_t *</type>
      <name>message_key</name>
      <anchorfile>structSettingField.html</anchorfile>
      <anchor>ac8a166713eef87fb9adb5c8119c0d4dd</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>SettingType</type>
      <name>type</name>
      <anchorfile>structSettingField.html</anchorfile>
      <anchor>ae67eb62444a3ef84ce77260694c533c1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>offset</name>
      <anchorfile>structSettingField.html</anchorfile>
      <anchor>a1d9df18c4cf838434964e182d565b4d7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>size</name>
      <anchorfile>structSettingField.html</anchorfile>
      <anchor>a3b8afca1c975f184271f81e55763af53</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>enum_count</name>
      <anchorfile>structSettingField.html</anchorfile>
      <anchor>a1b26f28a04acef7e3ea2af0b7e1f1707</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>default_num</name>
      <anchorfile>structSettingField.html</anchorfile>
      <anchor>ab9dc0056bfc6811d5be0dd8600042c14</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>default_str</name>
      <anchorfile>structSettingField.html</anchorfile>
      <anchor>a3a2055d62a14725d4f8b08a50d6546d1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>affects_layout</name>
      <anchorfile>structSettingField.html</anchorfile>
      <anchor>ab9b0ae808d778bce54ba249994d87728</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>affects_weather</name>
      <anchorfile>structSettingField.html</anchorfile>
      <anchor>a5b5aa3e72da7efea998a16f6c833e4e3</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>SettingsInbound</name>
    <filename>structSettingsInbound.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>changed</name>
      <anchorfile>structSettingsInbound.html</anchorfile>
      <anchor>afe10d6eafb1c7b87bbf92d71cd16618f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>layout_changed</name>
      <anchorfile>structSettingsInbound.html</anchorfile>
      <anchor>a0191358313d7d00799bd893bc58e491f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>weather_changed</name>
      <anchorfile>structSettingsInbound.html</anchorfile>
      <anchor>a843cd791d2de3b7dc02479ba114cf969</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>SettingsPreview</name>
    <filename>structSettingsPreview.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>previewing</name>
      <anchorfile>structSettingsPreview.html</anchorfile>
      <anchor>abe456270c58e872ee136e87fa03caf55</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>last</name>
      <anchorfile>structSettingsPreview.html</anchorfile>
      <anchor>a8ce55453f39d51f371c0d87e1f26d3ca</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>SettingsSchema</name>
    <filename>structSettingsSchema.html</filename>
    <member kind="variable">
      <type>uint32_t</type>
      <name>key</name>
      <anchorfile>structSettingsSchema.html</anchorfile>
      <anchor>a8ebbf487f15d86af43b9aea6d0316c07</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>version</name>
      <anchorfile>structSettingsSchema.html</anchorfile>
      <anchor>a1ba82ee7252bbf6eac986e2e8cfcc10d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>first_size</name>
      <anchorfile>structSettingsSchema.html</anchorfile>
      <anchor>a631fe9764dad73ab2e4042366932ff3e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>void *</type>
      <name>blob</name>
      <anchorfile>structSettingsSchema.html</anchorfile>
      <anchor>a438d6811d84f07c545ee4446c8fa9c5b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>blob_size</name>
      <anchorfile>structSettingsSchema.html</anchorfile>
      <anchor>a596fbeb3c05f172304792c0479cea8cb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const SettingField *</type>
      <name>fields</name>
      <anchorfile>structSettingsSchema.html</anchorfile>
      <anchor>a0c8a65bed4b4810a0d8b5aa38b7ea2ed</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>field_count</name>
      <anchorfile>structSettingsSchema.html</anchorfile>
      <anchor>a06d990933c3f595e205f7cca8a63a5eb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool(*)</type>
      <name>migrate</name>
      <anchorfile>structSettingsSchema.html</anchorfile>
      <anchor>a98dd2666626795edfc3593fd9880b495</anchor>
      <arglist>(int stored_size)</arglist>
    </member>
    <member kind="variable">
      <type>const struct SettingsSchema *</type>
      <name>companion</name>
      <anchorfile>structSettingsSchema.html</anchorfile>
      <anchor>a0ca782030ce421247e781ebb459f438e</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>StockConfig</name>
    <filename>structStockConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structStockConfig.html</anchorfile>
      <anchor>ae0699f32855948ce685614e570317f38</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>poll_min</name>
      <anchorfile>structStockConfig.html</anchorfile>
      <anchor>a26c88d84596dd4347fe66f69a84fc698</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>persist_key</name>
      <anchorfile>structStockConfig.html</anchorfile>
      <anchor>a35aea9539901a173b4dc1343054dff80</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>StockSeed</name>
    <filename>structStockSeed.html</filename>
    <member kind="variable">
      <type>const StockStrip *</type>
      <name>strip</name>
      <anchorfile>structStockSeed.html</anchorfile>
      <anchor>ad8f30db92dc3f9f9c3127c38b6aa58ca</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>StockSlot</name>
    <filename>structStockSlot.html</filename>
    <member kind="variable">
      <type>char</type>
      <name>symbol</name>
      <anchorfile>structStockSlot.html</anchorfile>
      <anchor>a297cf0bffbcaf225d6be1979660efbb0</anchor>
      <arglist>[STOCK_SYMBOL_LEN]</arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>price_cents</name>
      <anchorfile>structStockSlot.html</anchorfile>
      <anchor>a5256275b025aa00f48cc430f0fb775be</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>change_pct</name>
      <anchorfile>structStockSlot.html</anchorfile>
      <anchor>a8dd9ac04b08e83a1400323dcd32e76f8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>ok</name>
      <anchorfile>structStockSlot.html</anchorfile>
      <anchor>afcd50802e50f27fd66ede857cd333679</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>places</name>
      <anchorfile>structStockSlot.html</anchorfile>
      <anchor>a5efe60dbcf74e464ad264db7460a0c74</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>StockStrip</name>
    <filename>structStockStrip.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>count</name>
      <anchorfile>structStockStrip.html</anchorfile>
      <anchor>a42f670ac4726b7bda534a6a5b0856b03</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>StockSlot</type>
      <name>slot</name>
      <anchorfile>structStockStrip.html</anchorfile>
      <anchor>a45e9c3f96711770e84c15dbc8ba8f14a</anchor>
      <arglist>[STOCK_SLOTS_MAX]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>StoreFetch</name>
    <filename>structStoreFetch.html</filename>
    <member kind="variable">
      <type>StorePoll</type>
      <name>poll</name>
      <anchorfile>structStoreFetch.html</anchorfile>
      <anchor>a5b02e91cae8fecfcff25a25c162bd923</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>AppTimer *</type>
      <name>timer</name>
      <anchorfile>structStoreFetch.html</anchorfile>
      <anchor>a4850747c6e69fbb4bfbd859aa8ca8d14</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>void(*)</type>
      <name>request</name>
      <anchorfile>structStoreFetch.html</anchorfile>
      <anchor>a6faa1b9a94dd4e7faf5bb6ff5de4087d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>first_ms</name>
      <anchorfile>structStoreFetch.html</anchorfile>
      <anchor>a57bae37532649062e21d44b21b93a0ff</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>StorePoll</name>
    <filename>structStorePoll.html</filename>
    <member kind="variable">
      <type>time_t</type>
      <name>next</name>
      <anchorfile>structStorePoll.html</anchorfile>
      <anchor>a324f51d57d9b85613a6ea5ab1c6411e7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>poll_min</name>
      <anchorfile>structStorePoll.html</anchorfile>
      <anchor>a8ddb0db53f8ee2769ef42460bbd94303</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structStorePoll.html</anchorfile>
      <anchor>ad96becb58ae977574a0b761caa011cb8</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>SystemConfig</name>
    <filename>structSystemConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structSystemConfig.html</anchorfile>
      <anchor>a3a51107da6d0eccf43036c688e77b2fa</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>BtVibePolicy</type>
      <name>vibe</name>
      <anchorfile>structSystemConfig.html</anchorfile>
      <anchor>a7009ff4ab3db654c9944b6cc01c4d9d2</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>SystemSeed</name>
    <filename>structSystemSeed.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>battery</name>
      <anchorfile>structSystemSeed.html</anchorfile>
      <anchor>a51e6c8c9c417fce174a71a3ba8d3994d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>charging</name>
      <anchorfile>structSystemSeed.html</anchorfile>
      <anchor>a709c393ec6012a6fccd8bfba55c21594</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>bluetooth</name>
      <anchorfile>structSystemSeed.html</anchorfile>
      <anchor>aace126b5167d9b3e1b8b6caa82717dee</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>next_alarm</name>
      <anchorfile>structSystemSeed.html</anchorfile>
      <anchor>ab5d79666596362e29fc16f637bb07ae7</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>TimeBand</name>
    <filename>structTimeBand.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>start_min</name>
      <anchorfile>structTimeBand.html</anchorfile>
      <anchor>a740086bb48f2ad7e76e859f9eb151232</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>span_min</name>
      <anchorfile>structTimeBand.html</anchorfile>
      <anchor>a9841d94a14ac1b0ca9e1f33868437da5</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>TimeBandSpan</name>
    <filename>structTimeBandSpan.html</filename>
    <member kind="variable">
      <type>int</type>
      <name>from</name>
      <anchorfile>structTimeBandSpan.html</anchorfile>
      <anchor>a3e97f13ab587ef30e42ededc9f0a595b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>to</name>
      <anchorfile>structTimeBandSpan.html</anchorfile>
      <anchor>a0520d74d4aa34d60477daf1e2845e6e7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>clipped_start</name>
      <anchorfile>structTimeBandSpan.html</anchorfile>
      <anchor>a9a878a11dc8dcb894f60e121ffb50c20</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>clipped_end</name>
      <anchorfile>structTimeBandSpan.html</anchorfile>
      <anchor>abb8db41808468ee3b0693a2a427e12c9</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>TimeConfig</name>
    <filename>structTimeConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structTimeConfig.html</anchorfile>
      <anchor>af951cac1e7733963949ff707dcfe650e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>minute_tick</name>
      <anchorfile>structTimeConfig.html</anchorfile>
      <anchor>a2c93b890d0d369c7e4b82648bac39d20</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>beats</name>
      <anchorfile>structTimeConfig.html</anchorfile>
      <anchor>a9f051ec76f4f1a95058f5ec52506aabc</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>hourly</name>
      <anchorfile>structTimeConfig.html</anchorfile>
      <anchor>ab302b6ad83ef9a9f1a26f0bcab293e16</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WakeConfig</name>
    <filename>structWakeConfig.html</filename>
    <member kind="variable">
      <type>WakeTrigger</type>
      <name>trigger</name>
      <anchorfile>structWakeConfig.html</anchorfile>
      <anchor>a2bab66eeb3177dffdc32e2e759ee9fea</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>raise_delay</name>
      <anchorfile>structWakeConfig.html</anchorfile>
      <anchor>a2e270386322c5572cf0d449f05188ed5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>rest_on_low_battery</name>
      <anchorfile>structWakeConfig.html</anchorfile>
      <anchor>aff99bd63a4ea03fdef7361aff80f4c5e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>void(*)</type>
      <name>woke</name>
      <anchorfile>structWakeConfig.html</anchorfile>
      <anchor>a97de51a6f8b94a59f4f57d895f65723b</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WeatherClock</name>
    <filename>structWeatherClock.html</filename>
    <member kind="variable">
      <type>time_t</type>
      <name>now</name>
      <anchorfile>structWeatherClock.html</anchorfile>
      <anchor>a9fdd4c975baaa069590ed44b86c207a1</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>day_start</name>
      <anchorfile>structWeatherClock.html</anchorfile>
      <anchor>a3ae8fad6167ba4194d754c420fed06cb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>hour</name>
      <anchorfile>structWeatherClock.html</anchorfile>
      <anchor>a8ff4a083b881047a4608b0d328c3b6e6</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>minute</name>
      <anchorfile>structWeatherClock.html</anchorfile>
      <anchor>a7562e2fafbe4bd092596ab24d60c1c21</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>second</name>
      <anchorfile>structWeatherClock.html</anchorfile>
      <anchor>a392bd2d9e6c9ecc8247663108492fcbb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>wday</name>
      <anchorfile>structWeatherClock.html</anchorfile>
      <anchor>a8e6c870f60a2694eaa5e8af7755bf724</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WeatherConfig</name>
    <filename>structWeatherConfig.html</filename>
    <member kind="variable">
      <type>bool</type>
      <name>live</name>
      <anchorfile>structWeatherConfig.html</anchorfile>
      <anchor>ad002199ba6f3a4b7af38924a8bb640e7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>poll_min</name>
      <anchorfile>structWeatherConfig.html</anchorfile>
      <anchor>ae74aa3985257e1cabb55468fb482cba4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint32_t</type>
      <name>persist_key</name>
      <anchorfile>structWeatherConfig.html</anchorfile>
      <anchor>aea465941bd98b1490454738c7af6088e</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WeatherDaily</name>
    <filename>structWeatherDaily.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>count</name>
      <anchorfile>structWeatherDaily.html</anchorfile>
      <anchor>abbd4a49f7df11b0756e1418e49fb391b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>base_weekday</name>
      <anchorfile>structWeatherDaily.html</anchorfile>
      <anchor>af780eee24c1b9f82b788f4fdcd7379c8</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>WeatherDayCol</type>
      <name>col</name>
      <anchorfile>structWeatherDaily.html</anchorfile>
      <anchor>a989f24bc5dd7bd2740be75a9b1be6904</anchor>
      <arglist>[WEATHER_FORECAST_COLS]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WeatherDayCol</name>
    <filename>structWeatherDayCol.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>code</name>
      <anchorfile>structWeatherDayCol.html</anchorfile>
      <anchor>ac38766be593b08c4c3abdc4a89626203</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>temp_max</name>
      <anchorfile>structWeatherDayCol.html</anchorfile>
      <anchor>ad3f35b86fa0243cf336df447a5823c64</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>temp_min</name>
      <anchorfile>structWeatherDayCol.html</anchorfile>
      <anchor>a07060351177da6c12bd309d7c76e79ab</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WeatherHourCol</name>
    <filename>structWeatherHourCol.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>code</name>
      <anchorfile>structWeatherHourCol.html</anchorfile>
      <anchor>ae088f957b24a2f5b36846803d1e1b383</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>temp</name>
      <anchorfile>structWeatherHourCol.html</anchorfile>
      <anchor>a1775eddd69fb1c024595af53454d0e22</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WeatherHourly</name>
    <filename>structWeatherHourly.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>count</name>
      <anchorfile>structWeatherHourly.html</anchorfile>
      <anchor>ad43f77992787c31c31ee2048e367a58e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>base_hour</name>
      <anchorfile>structWeatherHourly.html</anchorfile>
      <anchor>ad7a834d6b6571d80f22136ef20ef9e41</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>step_hours</name>
      <anchorfile>structWeatherHourly.html</anchorfile>
      <anchor>a7cc8b049ea31e32b4c89ee2f49294eaa</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>WeatherHourCol</type>
      <name>col</name>
      <anchorfile>structWeatherHourly.html</anchorfile>
      <anchor>a6bac632eda867f46146ff87090e81473</anchor>
      <arglist>[WEATHER_FORECAST_COLS]</arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WeatherMessage</name>
    <filename>structWeatherMessage.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>groups</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a2ef77286e2f02067ca9e7437aca389a6</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>bool</type>
      <name>ok</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a328318e4aa166fec155634010ddf8431</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>temp</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a975df3054641eddb181006370fe704be</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>cond</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>af788f75769fe248ae57b11f9eb626fdd</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>humidity</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a58ad44b76adbf7e94a0b5acb50c04783</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>wind_kmh</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a16481e6e0f37ab4e8d86756af480984b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>wind_dir</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a51a1436b6e9630b7f1c9f9c420607120</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>cond_label</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>ad6aae8415749e405ce9892c61daa06cb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>sunrise</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a423bfb57af732fbe40889a50a5d6604f</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>sunset</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a2adc5a90619bd4a3572ff13fc54bf45c</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>uv</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>aa64e5b7422e22ec1eb018b0afe7bf56d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>temp_max</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a217ead73acf2ca31c797d0e536dfff33</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>temp_min</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a16a30cff51ac31165840714b5bac5227</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>precip_chance</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a196b4cbc8502c9c6e24d1040d4ff8ce2</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>feels_like</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>ace9fa48992630d940ef2fbd4e21dfd05</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>pressure</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>ae9d770ab1a1756f491395ca35cf2014e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>dew_point</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a9b16dd1fd8f5a9f6ee2c3d7902e57368</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const uint8_t *</type>
      <name>hourly</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a7b03071ef02a2a9a5906f65735f1b010</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>hourly_len</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a9137b2f3ba3f619fbecd49e518a97bcb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const uint8_t *</type>
      <name>daily</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>afc89d1fd8b8de86ea19a1704a0623543</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>daily_len</name>
      <anchorfile>structWeatherMessage.html</anchorfile>
      <anchor>a2246248b9662e9e1bd5ca6c8ed1a4096</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WeatherSeed</name>
    <filename>structWeatherSeed.html</filename>
    <member kind="variable">
      <type>int16_t</type>
      <name>temp</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>a800405640fdfe30f5f50c13c2ff784c6</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>cond</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>a93c60f615195612444d3d584e7a669cb</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>humidity</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>a3283c2db1cab5449deea79f7ec44ff4d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>wind_kmh</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>a709b8a2cb2aa19136736b221aa2b600d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>wind_dir</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>abe78d980ed72ae675e9e9c4aac94baf5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const char *</type>
      <name>cond_label</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>aa97c3694fa89fbfa1c502bdd12b33a91</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>sunrise</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>aba05dbb6d3d4c5affa61bd1bfab8fdf4</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>sunset</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>addb3dcd8ffd37faf745214d6503b30cf</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>uv</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>af976c15fe0ef750a0e83a1250f6bea43</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>temp_max</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>a61eddb007829da41b47f94582d5c43a6</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>temp_min</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>a961fe24ad83d628b251f98ad0e96b32d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>precip_chance</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>a87dffebd1350edddd8bff9f6488f6437</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>feels_like</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>abb6bbc297a857aaca63ced30f49e05e7</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>pressure</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>a90ff9b074f7922ebde4f03d1acb34902</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>dew_point</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>a0511b520955d08ad1183532ad35cb828</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const WeatherHourly *</type>
      <name>forecast_hourly</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>afa5fea3e4ef452f8a9fedf2f5d125a04</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const WeatherDaily *</type>
      <name>forecast_daily</name>
      <anchorfile>structWeatherSeed.html</anchorfile>
      <anchor>a982b6926993492b778b20d9fbf5e6bcb</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WeatherState</name>
    <filename>structWeatherState.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>tag</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>ada60a92f0690b1a06bca06d42984ae7a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>temp</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>ae41f90ba55b0a7b7f53812816ee435d0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>cond</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a7e43f225b231eed29dffcecb9f8c7d2f</anchor>
      <arglist>[32]</arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>cond_label</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>aff9f98e3f9cbf2fab7b41e46d7552c56</anchor>
      <arglist>[20]</arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>humidity</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>aab2b5a749e4b0f1b2e4a98e04e811694</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>wind_kmh</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>ac89a66ed27ff84aa61675f2b78d4784e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>char</type>
      <name>wind_dir</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>ac4711deb819db30232d3cbb525ddeafe</anchor>
      <arglist>[4]</arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>sunrise</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a297b2b392f2d3752f55360f3ffd30d9d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int16_t</type>
      <name>sunset</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a4e42b02e63c4eca428a9c75a12133583</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>uv</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a31a4fb50d7112a091d3c60d6a7f89903</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>temp_max</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a7608d767f3af291200139974bef30df5</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>temp_min</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a1317a6f4ed770efe3bdf6352dbe7d1a2</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>precip_chance</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a27ceeb5c3bd3ae1d840b53f10f8ad709</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>feels_like</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>adb364d466033e6a7031057861d40b6e2</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>pressure</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a10a0c1b94135d6c9d6ed2e49102e6e0e</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>int</type>
      <name>dew_point</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a8a4412e90af8c10f96abe56ea378170a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>forecast_day</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>af60f8192ef84bbbd9b6decd7cd2f4c77</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>WeatherHourly</type>
      <name>hourly</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a51b784635421b939e7c3d77c78523d92</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>hourly_first</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a0880368890fa96ac09b581c38f07f714</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>daily_first</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>aa668cd1b177bbfd27dd0a60215ea6ec9</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>WeatherDaily</type>
      <name>daily</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a0585006c516149c78970319d8bdc07b0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>time_t</type>
      <name>last_sync</name>
      <anchorfile>structWeatherState.html</anchorfile>
      <anchor>a91c5cb1e7246a0080820a3dbb9eb689a</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>WireBitmap</name>
    <filename>structWireBitmap.html</filename>
    <member kind="variable">
      <type>uint8_t</type>
      <name>width</name>
      <anchorfile>structWireBitmap.html</anchorfile>
      <anchor>a70cd83939ec2657b22622773803e908b</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>height</name>
      <anchorfile>structWireBitmap.html</anchorfile>
      <anchor>a657c80b35a3c25600459681d5ec20f76</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint8_t</type>
      <name>colours</name>
      <anchorfile>structWireBitmap.html</anchorfile>
      <anchor>a3659d84f6820daba98a37a4b94fd558a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const uint8_t *</type>
      <name>palette</name>
      <anchorfile>structWireBitmap.html</anchorfile>
      <anchor>a0b67a64d95e3812fca054178d82ceaae</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const uint8_t *</type>
      <name>pixels</name>
      <anchorfile>structWireBitmap.html</anchorfile>
      <anchor>a8d8a6680cc1289e5e0b7dcd7a6a3a45d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>uint16_t</type>
      <name>row_bytes</name>
      <anchorfile>structWireBitmap.html</anchorfile>
      <anchor>a52a4a05b1ea2b81e97b58df3791a71a8</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="struct">
    <name>Zone</name>
    <filename>structZone.html</filename>
    <member kind="variable">
      <type>GRect</type>
      <name>rect</name>
      <anchorfile>structZone.html</anchorfile>
      <anchor>a25225c676df4e85a03e75dab3df8e22a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>FontId</type>
      <name>font_id</name>
      <anchorfile>structZone.html</anchorfile>
      <anchor>a34c68d9d67fb5a1616bd31447e3f9b19</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>GTextAlignment</type>
      <name>align</name>
      <anchorfile>structZone.html</anchorfile>
      <anchor>ad4476b64011cab9f23f617932288e4f6</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>GColor</type>
      <name>color</name>
      <anchorfile>structZone.html</anchorfile>
      <anchor>a44f03b8c83bbfaac1fc3c59936584f9a</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>FontId</type>
      <name>font_id_fallback</name>
      <anchorfile>structZone.html</anchorfile>
      <anchor>a1ce7118149bace3fb6260d85a0c8b159</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>GRect</type>
      <name>rect_fallback</name>
      <anchorfile>structZone.html</anchorfile>
      <anchor>a839f256ad624c5be0d82732ecab01f47</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>FontId</type>
      <name>font_id_fallback2</name>
      <anchorfile>structZone.html</anchorfile>
      <anchor>ae0fc160a4fcbf56dbef709fa11ed4192</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>GRect</type>
      <name>rect_fallback2</name>
      <anchorfile>structZone.html</anchorfile>
      <anchor>a896caa855cd84c0e6ef28c7c1856eafe</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>FontId</type>
      <name>font_id_fallback3</name>
      <anchorfile>structZone.html</anchorfile>
      <anchor>acfe63c946adc852f1475a9f8a68369c0</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>GRect</type>
      <name>rect_fallback3</name>
      <anchorfile>structZone.html</anchorfile>
      <anchor>a9991f1fe88fcf46da0b4e4e1fbdc8aab</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="group">
    <name>lib_core</name>
    <title>Core Helpers</title>
    <filename>group__lib__core.html</filename>
    <file path="src/c/core/clock/">astro.c</file>
    <file path="src/c/core/clock/">astro.h</file>
    <file path="src/c/core/clock/">beats.c</file>
    <file path="src/c/core/clock/">beats.h</file>
    <file path="src/c/core/clock/">clock_format.c</file>
    <file path="src/c/core/clock/">clock_format.h</file>
    <file path="src/c/core/clock/">date.c</file>
    <file path="src/c/core/clock/">date.h</file>
    <file path="src/c/core/clock/">duration.c</file>
    <file path="src/c/core/clock/">duration.h</file>
    <file path="src/c/core/clock/">hour_latch.c</file>
    <file path="src/c/core/clock/">hour_latch.h</file>
    <file path="src/c/core/clock/">moment.c</file>
    <file path="src/c/core/clock/">moment.h</file>
    <file path="src/c/core/clock/">moon.c</file>
    <file path="src/c/core/clock/">moon.h</file>
    <file path="src/c/core/clock/">nightsched.c</file>
    <file path="src/c/core/clock/">nightsched.h</file>
    <file path="src/c/core/clock/">progress.c</file>
    <file path="src/c/core/clock/">progress.h</file>
    <file path="src/c/core/clock/">rotate.c</file>
    <file path="src/c/core/clock/">rotate.h</file>
    <file path="src/c/core/clock/">solar.c</file>
    <file path="src/c/core/clock/">solar.h</file>
    <file path="src/c/core/clock/">tide.c</file>
    <file path="src/c/core/clock/">tide.h</file>
    <file path="src/c/core/clock/">time_config.c</file>
    <file path="src/c/core/clock/">time_config.h</file>
    <file path="src/c/core/clock/">timeband.c</file>
    <file path="src/c/core/clock/">timeband.h</file>
    <file path="src/c/core/clock/">weekday.c</file>
    <file path="src/c/core/clock/">weekday.h</file>
    <file path="src/c/core/clock/">zone_setting.c</file>
    <file path="src/c/core/clock/">zone_setting.h</file>
    <file path="src/c/core/health/">goal_latch.c</file>
    <file path="src/c/core/health/">goal_latch.h</file>
    <file path="src/c/core/health/">goal_vibe_pattern.c</file>
    <file path="src/c/core/health/">goal_vibe_pattern.h</file>
    <file path="src/c/core/health/">goals.c</file>
    <file path="src/c/core/health/">goals.h</file>
    <file path="src/c/core/health/">hr_day.h</file>
    <file path="src/c/core/health/">hrv_choices.c</file>
    <file path="src/c/core/health/">hrv_choices.h</file>
    <file path="src/c/core/health/">hrv_log.c</file>
    <file path="src/c/core/health/">hrv_log.h</file>
    <file path="src/c/core/health/">hrv_motion.c</file>
    <file path="src/c/core/health/">hrv_motion.h</file>
    <file path="src/c/core/health/">hrv_run.c</file>
    <file path="src/c/core/health/">hrv_run.h</file>
    <file path="src/c/core/health/">hrv_shown.c</file>
    <file path="src/c/core/health/">hrv_shown.h</file>
    <file path="src/c/core/health/">minute_window.c</file>
    <file path="src/c/core/health/">minute_window.h</file>
    <file path="src/c/core/health/">step_hours.c</file>
    <file path="src/c/core/health/">step_hours.h</file>
    <file path="src/c/core/io/">bytes_le.h</file>
    <file path="src/c/core/io/">callback_list.c</file>
    <file path="src/c/core/io/">callback_list.h</file>
    <file path="src/c/core/io/">link_change.h</file>
    <file path="src/c/core/layout/">layout_string.c</file>
    <file path="src/c/core/layout/">layout_string.h</file>
    <file path="src/c/core/math/">pct.c</file>
    <file path="src/c/core/math/">pct.h</file>
    <file path="src/c/core/math/">scale.c</file>
    <file path="src/c/core/math/">scale.h</file>
    <file path="src/c/core/math/">series.c</file>
    <file path="src/c/core/math/">series.h</file>
    <file path="src/c/core/motion/">raise_look.c</file>
    <file path="src/c/core/motion/">raise_look.h</file>
    <file path="src/c/core/role/">role.c</file>
    <file path="src/c/core/role/">role.h</file>
    <file path="src/c/core/role/">setup_code.c</file>
    <file path="src/c/core/role/">setup_code.h</file>
    <file path="src/c/core/settings/">preview.h</file>
    <file path="src/c/core/text/">cstring_fit.c</file>
    <file path="src/c/core/text/">cstring_fit.h</file>
    <file path="src/c/core/text/">number_format.c</file>
    <file path="src/c/core/text/">number_format.h</file>
    <file path="src/c/core/text/">text_case.c</file>
    <file path="src/c/core/text/">text_case.h</file>
    <file path="src/c/core/ui/">font_slots.c</file>
    <file path="src/c/core/ui/">font_slots.h</file>
    <file path="src/c/core/ui/">icon_pack.c</file>
    <file path="src/c/core/ui/">icon_pack.h</file>
    <file path="src/c/core/ui/">paint_area.c</file>
    <file path="src/c/core/ui/">paint_area.h</file>
    <file path="src/c/core/ui/">pixel_runs.c</file>
    <file path="src/c/core/ui/">pixel_runs.h</file>
    <file path="src/c/core/ui/">ring_letter.c</file>
    <file path="src/c/core/ui/">ring_letter.h</file>
    <file path="src/c/core/units/">distance.c</file>
    <file path="src/c/core/units/">distance.h</file>
    <file path="src/c/core/units/">wind.c</file>
    <file path="src/c/core/units/">wind.h</file>
    <file path="src/c/core/weather/">forecast_age.c</file>
    <file path="src/c/core/weather/">forecast_age.h</file>
    <file path="src/c/core/weather/">uv_band.c</file>
    <file path="src/c/core/weather/">uv_band.h</file>
    <file path="src/c/core/weather/">weather_reading.c</file>
    <file path="src/c/core/weather/">weather_reading.h</file>
    <file path="src/c/core/weather/">weather_text.c</file>
    <file path="src/c/core/weather/">weather_text.h</file>
    <file path="src/c/core/weather/">wind_dir.c</file>
    <file path="src/c/core/weather/">wind_dir.h</file>
    <file path="src/c/core/weather/">wx_cond.c</file>
    <file path="src/c/core/weather/">wx_cond.g.h</file>
    <file path="src/c/core/weather/">wx_cond.h</file>
    <file path="src/c/core/weather/">wx_label.c</file>
    <file path="src/c/core/weather/">wx_label.h</file>
    <file path="src/c/core/wire/">calendar_wire.c</file>
    <file path="src/c/core/wire/">calendar_wire.h</file>
    <file path="src/c/core/wire/">coords.c</file>
    <file path="src/c/core/wire/">coords.h</file>
    <file path="src/c/core/wire/">music_art.c</file>
    <file path="src/c/core/wire/">music_art.h</file>
    <file path="src/c/core/wire/">music_track.c</file>
    <file path="src/c/core/wire/">music_track.h</file>
    <file path="src/c/core/wire/">phone_level.h</file>
    <file path="src/c/core/wire/">readings_panels.c</file>
    <file path="src/c/core/wire/">readings_panels.h</file>
    <file path="src/c/core/wire/">readings_wire.c</file>
    <file path="src/c/core/wire/">readings_wire.h</file>
    <file path="src/c/core/wire/">stock_wire.c</file>
    <file path="src/c/core/wire/">stock_wire.h</file>
    <file path="src/c/core/wire/">weather_wire.c</file>
    <file path="src/c/core/wire/">weather_wire.h</file>
    <file path="src/c/core/wire/">wire_bitmap.c</file>
    <file path="src/c/core/wire/">wire_bitmap.h</file>
    <file path="src/c/core/wire/">wire_caps.g.h</file>
    <file path="src/c/core/wire/">wire_read.h</file>
    <class kind="struct">HourLatch</class>
    <class kind="struct">MomentParts</class>
    <class kind="struct">TimeConfig</class>
    <class kind="struct">TimeBand</class>
    <class kind="struct">TimeBandSpan</class>
    <class kind="struct">GoalLatch</class>
    <class kind="struct">HrHour</class>
    <class kind="struct">HrDay</class>
    <class kind="struct">HrvSettings</class>
    <class kind="struct">HrvConfig</class>
    <class kind="struct">HrvBurst</class>
    <class kind="struct">HrvLog</class>
    <class kind="struct">HrvMotion</class>
    <class kind="struct">HrvRun</class>
    <class kind="struct">CallbackList</class>
    <class kind="struct">LinkState</class>
    <class kind="struct">RaiseLook</class>
    <class kind="struct">SettingsPreview</class>
    <class kind="struct">FontSlots</class>
    <class kind="struct">PackedIcon</class>
    <class kind="struct">PaintArea</class>
    <class kind="struct">RingPoint</class>
    <class kind="struct">RingSpot</class>
    <class kind="struct">RingLetter</class>
    <class kind="struct">RingCover</class>
    <class kind="struct">WeatherMessage</class>
    <class kind="struct">WeatherState</class>
    <class kind="struct">WeatherClock</class>
    <class kind="struct">CalendarEvent</class>
    <class kind="struct">CalendarStrip</class>
    <class kind="struct">MusicTrack</class>
    <class kind="struct">ReadingsPanelPlace</class>
    <class kind="struct">ReadingsPanels</class>
    <class kind="struct">ReadingsPanelSlots</class>
    <class kind="struct">ReadingSlot</class>
    <class kind="struct">ReadingIcon</class>
    <class kind="struct">StockSlot</class>
    <class kind="struct">StockStrip</class>
    <class kind="struct">WeatherHourCol</class>
    <class kind="struct">WeatherDayCol</class>
    <class kind="struct">WeatherHourly</class>
    <class kind="struct">WeatherDaily</class>
    <class kind="struct">WireBitmap</class>
    <member kind="define">
      <type>#define</type>
      <name>HOUR_LATCH_EMPTY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9462df08933e714a6f14495ba12c19e4</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>MOON_SYNODIC_SEC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga550e4dc38f3305d3ad3dcd0dd394de94</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>MOON_EPOCH_UTC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf586f63d0905b47c9548a10f0310bc81</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>TIDE_PERIOD_MIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa01e1adc5b81c1d2cc14f870a42e5f3f</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>TIMEBAND_DAY_MINUTES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad3c2b297779efc19aa0c02f2e8635917</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOAL_LATCH_BIT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga28950c5df4ab807d7d67670be557c6a6</anchor>
      <arglist>(goal)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOAL_LATCH_EMPTY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gabcf2faf3c7b9b8317e27def352a2baa6</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOAL_VIBE_PATTERN_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac243a4f6f24739af981d774ec0239a18</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOAL_VIBE_PATTERN_MIN_MS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab54a874b6049feca8ae295ccb128b029</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOAL_VIBE_PATTERN_MAX_MS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaba4f24cfae659b3e529708a6f70c61c3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_STEPS_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga81537884077e3b192bd08a30c00059f6</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_DISTANCE_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga78f05df0753fd059e6071abb1fd9b4f2</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_CALORIES_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gababbb2d611b78a66c6555ba6deb9c311</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_ACTIVE_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9aa2223ab51a75abd6ea2770d3b5b306</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_SLEEP_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa47b70e875f3592b0e9282c2052c97e1</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>GOALS_HR_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac1411d018ff4bd6f7fc23ec4b5be7b65</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HR_DAY_HOURS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae3dd69cb6828ef994edacf5f710a0707</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_STILL_CHOICES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2e4a3a8b7c89be03201f7bcec8866633</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_WALK_CHOICES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gabffb88b9f1bdf1a9183d0acbe4d1a983</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_SETTLE_CHOICES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaaa7efcce2fa2fb7c7b346a180a5f4986</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_SLOTS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaef8d372067c4fa13a781401cef30d6dd</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_HOURS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga24d8afb395355e1268c709cbcb6ac136</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_MS_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae62e193a45f5e99b5c7f083ae69f3079</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_NIGHT_GAP_MIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga46a85f845d87d94530bb5f06187f2458</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_NAP_FROM_MIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga300b215938ab954e0d365a5a447ba108</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_NAP_UNTIL_MIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3c96ec630f977cb0eab583f999c74c29</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_WALK_STEPS_DEFAULT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad46f32990b5080141609508a2f406f7c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_RECENT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga29d5cfdac8f3395b7cb700ab9408c1d6</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_ASLEEP</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga63f3ed0e45cc4da29578aad101c2c414</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_LOG_STATE_MASK</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga24a559688bccfd57843cf956f5b5766b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_MOTION_STILL_DEFAULT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga13618435dba1bc51f20f014a2de937bd</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_MOTION_MIN_SAMPLES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga1a2153b6e909b367d89943775c4c76e4</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_PPI_MIN_MS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaaefdc36c44d4b4bb7d75b49971dafa75</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_PPI_MAX_MS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga25c5320ce0b3cb8d6318006c39554d9c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_JUMP_PCT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaefbe63307314a051f668d64f02af5d87</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_QUIET_SEC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga59b2e0772453c9dc6f043dccff16db65</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_DIFFS_MIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf327b41b60f9c86f55e411ee317d2545</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_DIFFS_FULL</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga524644e6318004787bb4db9ecf847255</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_STALE_PERIODS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9506f432151279855933339ae78cfb91</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_STALE_MIN_SEC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga606ade592998e531ca1b4ee8336c1d51</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_HOLD_PERIOD_SEC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae821813667772afcba017bb0a1765c89</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_HOLD_MAX_SEC</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5cce8c8e009bc553503dee841fa01bc3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_SETTLE_GAPS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga353a8f23c99dd39c3dbfa02708208d29</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_SETTLE_GAPS_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacd7ae320dd9f133f840d906727165648</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STEP_HOURS_PER_DAY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab582a8ca15586973977cd7f48de42fa2</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>LAYOUT_INT_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga19726e59e3c59c41210823d2d3dac836</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_MIN_SIN2</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga23746e479147e437c09abce8a8507d83</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_MAX_SIN2</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga788b2734a5236514dee1e1c2eaff5fa4</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_LEAVE_MIN_SIN2</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2059bf07656171f22bebf674b2418f3d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_LEAVE_MAX_SIN2</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga68ab786dea04d6b851fd276284b46ce2</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_LEAVE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9ca0bcbd85dbcb60bdc394d8f5879679</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_DELAY_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6ba163aa2f7dd7da891fd7ea4bf1795c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RAISE_LOOK_DELAY_MEDIUM</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6178a1efe122920c439879dd1db1ea46</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_PREVIEW_TIMEOUT_S</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga763c7af21693df2410f188c828b6f1ef</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>FMT_SCALED_PLACES_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3c67c109edbbdab44304618301470a60</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>ICON_PACK_HEAD</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6cb73db4b7877b199cc5ef81e826cc7e</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>ICON_PACK_ENTRY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga53ac73b3cbf5afba718974a67896752d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_SUB</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga73c90f11f8b44800ae44bbc99b1059e6</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_SUB_SHIFT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaddffd2b5bd8001f1b9ff7b39db9a8d6c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_TURN_ONE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga16ade2f0f280ff2afc2380d95bcee7c7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_LETTER_FIRST</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab06a9f8ac4a6f8dfa2ac6b66533d7a83</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_LETTER_LAST</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga974fa6e516365da054b0b0565bac86b6</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_LETTER_UNITS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3acf6bd5393aa21d477b2fb9afbe39c3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_LETTER_ORIGIN_X</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa55ad9080b6601e4465fc85065a97f93</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_LETTER_ORIGIN_Y</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad43d20d8ec481be92e6ff8e17df4df17</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_GROUP_CURRENT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gace94f04d01ec6679143f9937fc0d7d35</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_GROUP_EXTRA</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad2a50305c20a2dc3acf340c9837a065b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_GROUP_FORECAST</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7eef9602c89fd58adb11e058618d1dd7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_GROUP_AIR</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga49eb8281314392449d74706359777576</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WX_COND_EACH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga710ccc7ecaa09946b618d027925b0c2a</anchor>
      <arglist>(X)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WX_COND_TOKEN_LEN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf4575f238d81aa1bf9b2c36693401cb0</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WX_COND_NIGHT_ENDING</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab9a04b425ab74065b8c3c6b849594c40</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WX_COND_NIGHT_LEN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae204af4aba228d010c1299270dc0a7d7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>MUSIC_ART_HEADER</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4fb48501601d13737b2a9af40864f780</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_PANEL_FIELDS_MAX</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga53783ff3213af28817cb9f97ec5859e2</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_PANEL_RECORD</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga897cc90742145ca180c7b555a306762a</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WIRE_BITMAP_HEADER</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9bdd337c7019b633d602df96e98e01e0</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WIRE_BITMAP_PALETTE_SIZE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac9eb8c2da6ccb08d28f4fed55abdb4cd</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>CallbackListFn</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gace9c32cbf32397ccc0a34a750ce3ea68</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="typedef">
      <type>void *(*)</type>
      <name>FontSlotLoad</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7c9edfdde131dda8d1f2cfcd8d5414c6</anchor>
      <arglist>(uint32_t resource)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>FontSlotUnload</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga82fc7dd46c44db9ab4043cc891631c8f</anchor>
      <arglist>(void *handle)</arglist>
    </member>
    <member kind="typedef">
      <type>WireBitmap</type>
      <name>MusicArt</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaed43d003324def1dd6a93c83bb5f3e26</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>ClockStyle</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac0a74990212c4be674e0784dd1df2603</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>CLOCK_STYLE_24H</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggac0a74990212c4be674e0784dd1df2603a13f279c9d55cf4495a7a9c3147164aaf</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>CLOCK_STYLE_12H</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggac0a74990212c4be674e0784dd1df2603a2f4872f512026f6d2ae661852d7fafd6</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>CLOCK_STYLE_12H_NO_LEAD</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggac0a74990212c4be674e0784dd1df2603a392a5865d87ec9b28b1044639616b913</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>MomentKind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa4585d1e070290c497282bd25f5e4b70</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>MOMENT_CLOCK</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaa4585d1e070290c497282bd25f5e4b70a0c79aa52995e4bea11aca4b2aa22b39b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>MOMENT_WEEKDAY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaa4585d1e070290c497282bd25f5e4b70a20fd722e3b5cfc45f2ba2389e5c05015</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>MOMENT_DATE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaa4585d1e070290c497282bd25f5e4b70a84851846ec9ef41a7c721e014ac71ac0</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>NightSchedMode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga90cd678ac8db70a4a741a5ef04cd8793</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>NIGHT_SCHED_OFF</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga90cd678ac8db70a4a741a5ef04cd8793a6a8c99fc2f822c3b640066f69ce2d997</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>NIGHT_SCHED_SOLAR</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga90cd678ac8db70a4a741a5ef04cd8793a0ff4de0039a79b3e04a3052f98707a73</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>NIGHT_SCHED_FIXED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga90cd678ac8db70a4a741a5ef04cd8793a8c275a9c35ee2c3bb0d2875a56b2b8be</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>GoalLatchGoal</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7b98b8d053da1e5e427ee85865aa164b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_LATCH_STEPS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7b98b8d053da1e5e427ee85865aa164ba2b5fb3c246dd8bb2ce7500002f2275ae</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_LATCH_CALORIES</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7b98b8d053da1e5e427ee85865aa164baab050e5c8ce6442dc2f80a046b973c13</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_LATCH_DISTANCE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7b98b8d053da1e5e427ee85865aa164ba9bbe2015af481b16ea0936b2cf59a489</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_LATCH_ACTIVE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7b98b8d053da1e5e427ee85865aa164ba0c8c56df75ba916cf3079e5b0cec7b02</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_LATCH_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7b98b8d053da1e5e427ee85865aa164ba52eb11f8e55323f16922c2ce62908906</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>GoalVibeKind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae7e078308f50a757752f931a40ca9d0a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_NONE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aabd3b3b42cd08ae79230f6d576d6412d8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_SHORT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aa0e006ae6aa83ed1835c0bf7a56899b3f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_LONG</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aa1771dff8456963d3dfbfd7b25a6adeed</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_DOUBLE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aa24a749dff25eb1115d2b7b4a8263fc79</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_CUSTOM</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aaee115debe7704d7fa2602f4186843875</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>GOAL_VIBE_KIND_LIST</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae7e078308f50a757752f931a40ca9d0aa81e48d38494e60b9591907b81c5e89b2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>HrvState</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae63b8153c70e7611881a2e05bec214a7</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_STATE_STILL</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae63b8153c70e7611881a2e05bec214a7a9213062236e43045db311812a26aaf1b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_STATE_BUSY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae63b8153c70e7611881a2e05bec214a7af27f31cad3ac4a0abd28c786cd30da8f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_STATE_WALKING</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae63b8153c70e7611881a2e05bec214a7a1c8df711fdc3517bfabac5e9412fda1c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>HrvCount</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7e84a97be9f69040bef94b003e32be1a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_COUNT_NOT_WALKING</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7e84a97be9f69040bef94b003e32be1aa4ccd07016c8f8f331da2df6f72663ffc</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_COUNT_STILL</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7e84a97be9f69040bef94b003e32be1aa3740bb5c8f987a4fc9163cd79f38a5d8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HRV_COUNT_ANY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga7e84a97be9f69040bef94b003e32be1aa70bb5f3e759fd417f790fa29180c301f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>LinkChange</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae74178abed5fae945e1364010e009448</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>LINK_SAME</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae74178abed5fae945e1364010e009448a432b1d29bb1f587e2c7bbc80f36164aa</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>LINK_DROPPED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae74178abed5fae945e1364010e009448a8d4fd3f7d66697a5ec2983845f66e644</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>LINK_RECONNECTED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggae74178abed5fae945e1364010e009448a26d88e62a7d3a8a7278e8825d95f56b6</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>Role</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacdd79a1a4f81dd6ee5cddcb21149b951</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>ROLE_DAY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacdd79a1a4f81dd6ee5cddcb21149b951a01ba56e04901f02d0afcd73315f6c8eb</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>ROLE_NIGHT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacdd79a1a4f81dd6ee5cddcb21149b951ae389e94798afb9fed7f0cbe4e569e0b4</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>ROLE_QUIET</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacdd79a1a4f81dd6ee5cddcb21149b951afb5b202311c68c4f734aa40f047b74e0</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>SettingsMessageKind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3838bdb6be293c740361e77c78691d3d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_MESSAGE_PLAIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga3838bdb6be293c740361e77c78691d3da6bc199b7517c2da47c0d4c5d610d537e</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_MESSAGE_COMMIT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga3838bdb6be293c740361e77c78691d3dae3f19fadb52402d60746e6d615ce236b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_MESSAGE_PREVIEW</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga3838bdb6be293c740361e77c78691d3da02db03f638ef7ebabfd4790722deaf94</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_MESSAGE_END</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga3838bdb6be293c740361e77c78691d3dad32044a35369040999e8010aad186130</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>SettingsPreviewAction</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacb4368894ef3355fca3184deef5267ed</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_SAVE_IF_MOVED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267edaf8733993120d9065bfac4bbd0cda9e5e</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_SAVE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267edaba422484d36d47ef825f1b52d0932958</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_APPLY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267eda058514f558283846408140c56c276be8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_HOLD</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267edadeac064b92c557de9fd6ac29bd4a1d19</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_REVERT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267eda46459941ac2bed92a458e027056946fd</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTINGS_PREVIEW_NOTHING</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggacb4368894ef3355fca3184deef5267edae4b61a85d43fe9c901b53807c38fe755</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>FontSlotState</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gabd8aa4927cda7d0e7c6d41f16b59773c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>FONT_SLOT_UNOWNED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggabd8aa4927cda7d0e7c6d41f16b59773ca6ed032047afedb5d59c723e1eebe67d1</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>FONT_SLOT_OWNED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggabd8aa4927cda7d0e7c6d41f16b59773ca5864de48c2c19f5bd37e2f160930b2ef</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>FONT_SLOT_LOADED</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggabd8aa4927cda7d0e7c6d41f16b59773cae0f587a65b22db60cbab2e14657bb54e</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>WindUnit</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga81835140b8dd390d395cd5fcf7dee1b1</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WIND_UNIT_KMH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga81835140b8dd390d395cd5fcf7dee1b1aa05ca61b7909a966d95caac6d27dc51c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WIND_UNIT_MPH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga81835140b8dd390d395cd5fcf7dee1b1a3d492848e908a0c4425a669ee67ee63b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WIND_UNIT_KTS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga81835140b8dd390d395cd5fcf7dee1b1a60a6d323d0f94b93a78fc02d92b6545d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WIND_UNIT_MS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga81835140b8dd390d395cd5fcf7dee1b1ae2b15fe48410daeee405fc533127c566</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WIND_UNIT_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga81835140b8dd390d395cd5fcf7dee1b1a93a87520ef04d333e59aced98692a2ea</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>UvBand</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5ca55b9e69235c86280b6f126493cf8a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_NONE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aad74569e2ebfe131e5a25d81ba63a5910</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_LOW</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aa135ff7d88afa2c549ca23f517af21dc2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_MODERATE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aaa221336e627a94321ccc46da7da5a739</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_HIGH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aa31059fa1666a62bfd849ed84082bb9b1</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_VERY_HIGH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aa0f2765a9b60dbfca65ca374e6adaa239</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>UV_BAND_EXTREME</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga5ca55b9e69235c86280b6f126493cf8aada94409ee138b768a63162746bce87df</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>WxCond</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9421de4c15783a83fa65e156b89c355f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_CLEAR</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fab715353cef1077a4f81bf3022d7ff1b9</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_PCLDY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fac70ab838717568275ae531dd04313b0f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_CLDY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fad8df7a26e7019b059a665529b925a1a8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_FOGGY</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa449e280c8168731280d7cd25cf8d2ee0</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_DRZL</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa497b0ea7e083043fa33361b05c2a933f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_FZDZ</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa2bd9ef49b035063b5d4c5d1f90c654b6</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_RAIN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa37a4645d62ffb97e6e5f5911281319d5</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_FZRN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa7457a58717005e93765d76a649d80428</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_SNOW</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa87f5b81c4f0572ae827f093f3e055b90</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_SHWR</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa4019d928980d25431663c7dba6ec1266</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_SNSH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa1d9077d97bc0b0e07fdbd1169aede0b7</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_STRM</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa9313c6631d59f675046fc9da15aff092</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_COUNT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fa9d358fbc807306dd0ef5ad8a31fea111</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WX_COND_UNKNOWN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga9421de4c15783a83fa65e156b89c355fabc721de38ea50fb8b77d72c75fac52ec</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>ReadingsPanelColour</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaffb9f17c1276477dc794dfdee6632f40</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOUR_ACCENT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a77abf6903565ca45bb95c959f3f4b641</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOUR_VALUE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a029eff74ec9c56e7d72ba2bf205b537d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOUR_ICON</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a2ac43c3124d9338317d8972cf290322a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOUR_SUBTITLE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a5db004a4825fd0db2c81c4d05a29ada7</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOUR_BACKGROUND</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a275bbced9d7159ffcf60d14c6594fe3b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_COLOURS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ggaffb9f17c1276477dc794dfdee6632f40a8a11ed9b77d62754eeb0d822ac221966</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>ReadingsPanelStyle</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga84316354ddad03217cba14673018123f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_STYLE_BIG</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga84316354ddad03217cba14673018123fab8bb0f7182557d2a901a7c96bccc7d6a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_STYLE_ROWS</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga84316354ddad03217cba14673018123fadf0e6f446599fd2cf8f0ac3599a60c18</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>ReadingsPanelHeader</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga109274c39a1e47580b6cba350dbfeca4</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_HEADER_NAME</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga109274c39a1e47580b6cba350dbfeca4a4c19f96eac8857b0115382a3366da609</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_HEADER_FIELD</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga109274c39a1e47580b6cba350dbfeca4a99528c1b675d092a00ea238d5d15969b</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_HEADER_OWN</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga109274c39a1e47580b6cba350dbfeca4adcbbe773ce131e409c3fc6d1b1bc923c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READINGS_HEADER_OFF</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga109274c39a1e47580b6cba350dbfeca4a820e91f6bbeb3a49c2a148fe640e201c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>ReadingShows</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga125d3a9eccde42eee98fdf81c58ef928</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READING_SHOWS_DASH</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga125d3a9eccde42eee98fdf81c58ef928a95357ec80eccd222e0d1852e552c4ba2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READING_SHOWS_VALUE</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga125d3a9eccde42eee98fdf81c58ef928aacd91530928288554fc133abb7b09eda</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>READING_SHOWS_MOMENT</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gga125d3a9eccde42eee98fdf81c58ef928a5c464b5c14a9d44870b93d2b01cb40ba</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>int32_t</type>
      <name>astro_jd_centi</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8847a29aa0210773d90c83257417e30d</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>beats_from_ms</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga748d1547c38334f1800f0d0bf0ddfb63</anchor>
      <arglist>(int32_t ms_into_bmt_day)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>ms_until_next_beat</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7b06de249c8214693fdf100d868f54f4</anchor>
      <arglist>(int32_t ms_into_bmt_day)</arglist>
    </member>
    <member kind="function">
      <type>int32_t</type>
      <name>beats_ms_from_hms</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga60ea394a4edab1661bfdfcec61a49a73</anchor>
      <arglist>(int hour, int minute, int second, uint16_t ms)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>beats_has_token</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaaed371b1b105688cc7ca824ba6ed0090</anchor>
      <arglist>(const char *format)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>beats_expand_token</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2fdfec41ce1bb098586cf3d82c921cd5</anchor>
      <arglist>(char *text, int beats)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>clock_meridiem</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga23e71e72d9f1a52c2f002412f617ccc4</anchor>
      <arglist>(int hour24, ClockStyle style)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>clock_format_hm</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga1a64056f265b6640e8765e699feea236</anchor>
      <arglist>(char *out, size_t n, int hour24, int minute, ClockStyle style)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>clock_format_minutes</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4cc5e2cd6ae213f1ee6712c92e8553a4</anchor>
      <arglist>(char *out, size_t n, int minutes)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_iso_week</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaee874b4db4f19a63aec92cf2c57defd2</anchor>
      <arglist>(int year, int yday, int wday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_iso_week_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0c190d7c5d5f7d46fc36c3f04bd3e56a</anchor>
      <arglist>(int year, int yday, int wday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_iso_weeks_in_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga70f355976c89a7190d80f6d344631710</anchor>
      <arglist>(int year)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_day_of_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadde776e9b470fd4e9df1307415b09851</anchor>
      <arglist>(int yday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_days_left_in_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3c68f59a1602b5e27b1a05a0d63b499c</anchor>
      <arglist>(int year, int yday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_weeks_left_in_year</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8892a0d27efd802c98dfb09c52acf19b</anchor>
      <arglist>(int year, int yday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_days_in_month</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaef88f0efc2274de9f1984658aea37f9b</anchor>
      <arglist>(int year, int mon0)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_first_wday</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0b126160626de63678618d54227455ad</anchor>
      <arglist>(int wday, int mday)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>date_days_between</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae9adb897098ef8db9dd81af486e8d1b2</anchor>
      <arglist>(int year_from, int yday_from, int year_to, int yday_to)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>date_format_day_first</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga279977b474ba4fb4f1441ee81f4d7eaa</anchor>
      <arglist>(const char *format)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>duration_hm</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4fe493c620f4247fb241b538db2aec72</anchor>
      <arglist>(char *out, size_t n, int minutes)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>duration_hm_compact</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0b34387761f2f9297553dcad5ac0f206</anchor>
      <arglist>(char *out, size_t n, int minutes)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>duration_reading</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga108f00d4451d5c1579f21233b69fecbf</anchor>
      <arglist>(char *out, size_t n, int minutes, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>time_t</type>
      <name>hour_latch_start</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7c35b1a9c0faafc665826130832ddf52</anchor>
      <arglist>(time_t now, int tm_min, int tm_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hour_latch_take</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaafead0993ab7c57e2ae8a7b8fe65d6d7</anchor>
      <arglist>(HourLatch *latch, int tick_min, time_t start)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hour_latch_seed</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3cbf613cf79116cd37b00238914036f8</anchor>
      <arglist>(HourLatch *latch, time_t start)</arglist>
    </member>
    <member kind="function">
      <type>MomentKind</type>
      <name>moment_kind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4a45fb855811614de74272326bfb5283</anchor>
      <arglist>(MomentParts at, MomentParts now)</arglist>
    </member>
    <member kind="function">
      <type>int32_t</type>
      <name>moon_age_sec</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf635be67f90fcbcc72361db3e1b899e0</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>moon_glyph_index</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga83dfa9388ce19b76dd9f18ffc9135a67</anchor>
      <arglist>(time_t utc, int count)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>moon_illumination_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa3fa4262c82f6312ffc7ac9a36ad08e1</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>moon_phase_name</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6a99ed843383ec7d057306db91bb91fc</anchor>
      <arglist>(time_t utc)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>moon_days_to_phase</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3c81c549c8dfe4c2751f023abfe727b7</anchor>
      <arglist>(time_t utc, bool to_full)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>clock_window_contains</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga284e05094c9084b2fca021122f13488d</anchor>
      <arglist>(int start, int end, int now)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>night_schedule_active</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab655e624866f012b97621268f0038504</anchor>
      <arglist>(int mode, int now, int rise, int set, int fixed_start, int fixed_end, bool have_night)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_hour_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga777b59997a33ba58edb2a35718d46514</anchor>
      <arglist>(int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_day_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9f5c5d51357cdff2c044a22b5daa96d8</anchor>
      <arglist>(int hour, int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_week_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac822689c2904663255c09ddb723a262b</anchor>
      <arglist>(int wday, int week_start, int hour, int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_year_pct</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaba8a9ff681b5347fdfe7ece5ca772dc1</anchor>
      <arglist>(int year, int yday, int hour, int min, int sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>progress_week_day</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaff5cdd910a113d27b46c4eafa496dfe3</anchor>
      <arglist>(int wday, int week_start)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>rotate_index</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2c930ac9149442ad63c57a55927f6090</anchor>
      <arglist>(int year, int yday, int hour, int minute, int interval_min, int count)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>solar_day_progress</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac982a31420ab76dbaa86ab1885c065ad</anchor>
      <arglist>(int rise, int set, int now)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>solar_night_progress</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaee0b6058425e523d5393b77aceb34a54</anchor>
      <arglist>(int rise, int set, int now)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>solar_next_event</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga974fb27e5854c3558a46a423c0e9e621</anchor>
      <arglist>(int rise, int set, int now, bool *is_sunrise)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>tide_level</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9ca1c1d9a5df71a89fc61da050ca3b8d</anchor>
      <arglist>(int32_t minutes)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>tide_rising</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga910d5986818e759ad59e4e50cefdbe8f</anchor>
      <arglist>(int32_t minutes)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>time_config_same_tickers</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafdebf69530ed918eaeb2fb2e00b7e154</anchor>
      <arglist>(TimeConfig a, TimeConfig b)</arglist>
    </member>
    <member kind="function">
      <type>TimeConfig</type>
      <name>time_config_reconfigured</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga97a3a19c7df73172fc1ef49f4784a479</anchor>
      <arglist>(TimeConfig cfg, bool pinned)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>time_config_reconfigure</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga23e87de26014fa5fd1b5644213852011</anchor>
      <arglist>(TimeConfig *running, TimeConfig cfg, bool pinned)</arglist>
    </member>
    <member kind="function">
      <type>TimeBand</type>
      <name>timeband_full_day</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2e4ca30c1616284c941596b66bcc6158</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>TimeBand</type>
      <name>timeband_from_hour</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga1e2241cf9d353b6c48f57c9e49dbcbe9</anchor>
      <arglist>(int base_hour, int span_min)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>timeband_offset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac788ab450b30bbb9e4c0c16e2a96d1de</anchor>
      <arglist>(TimeBand band, int minute_of_day)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>timeband_pos_offset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga464dfe5bbece0af2f5539d0616fd7643</anchor>
      <arglist>(TimeBand band, int length, int offset_min)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>timeband_clip</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0a00805862511df587e96edc9083c7da</anchor>
      <arglist>(TimeBand band, time_t window_epoch, time_t start, time_t end, TimeBandSpan *out)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>timeband_clip_daily</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7ec5edf0ceeb305eed2d84da3130a0ba</anchor>
      <arglist>(TimeBand band, int from_min, int to_min, TimeBandSpan *out, int max_out)</arglist>
    </member>
    <member kind="function">
      <type>time_t</type>
      <name>timeband_window_epoch</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga63e7a4d00b37b74522dc6eaab727b6f8</anchor>
      <arglist>(TimeBand band, time_t now, int now_min)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>weekday_short</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadccedafdeb6e437c664e8426bfd9812b</anchor>
      <arglist>(int wday)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>zone_setting_is_set</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga48a1bec6aa209e10ce939af6b9d53222</anchor>
      <arglist>(const char *value)</arglist>
    </member>
    <member kind="function">
      <type>int16_t</type>
      <name>zone_setting_offset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6654376c135443aa4f6756f406340f02</anchor>
      <arglist>(const char *value)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>zone_setting_label</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9f625161eafd8ce62405cce899c8ff80</anchor>
      <arglist>(const char *value)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>goal_latch_update</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga69f228c432109fc798b2eb1a81e4c391</anchor>
      <arglist>(GoalLatch *latch, int day, const int readings[GOAL_LATCH_COUNT], const int targets[GOAL_LATCH_COUNT])</arglist>
    </member>
    <member kind="function">
      <type>GoalVibeKind</type>
      <name>goal_vibe_pattern_kind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga194d670c0cb59a0cd7826e2bb3b15ead</anchor>
      <arglist>(const char *pick)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goal_vibe_pattern_parse</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga53d668bbd2ebdbe269acceb161a9f223</anchor>
      <arglist>(const char *text, uint32_t *out, int capacity)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_steps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga939207e2d703833e67cbf48382d0b193</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_distance_m</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga945d507078b2a1f1bcffb2d1bfaff6f5</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_calories</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab5c0649f6d8925d8d5cb553a21570d3b</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_active_min</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga279f4876566255df40de92a7d4fc2ffb</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_sleep_min</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8e28810a14d36a4ca94f3edf51d6f2bb</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>goals_hr_limit</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad0ddb61383b9a9bcd75c95f13ea1a8f7</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hr_day_clear</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga10a8d6b3da25bae2446917c4d2926172</anchor>
      <arglist>(HrDay *day)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hr_day_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3d58235334983237da2d42be7603056a</anchor>
      <arglist>(HrDay *day, int hour, int bpm)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hr_day_hour_avg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9e6cbd7e421ca0ebd91abd4389a09e0c</anchor>
      <arglist>(const HrDay *day, int hour)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hr_day_stats</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga66d1f37711cadadbbcc9d15f90fef1cf</anchor>
      <arglist>(const HrDay *day, int *low, int *avg, int *high)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_choice_still_mg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga281f49336b39ea8e2930d08685ced03f</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_choice_walk_steps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab1506acb505e178caeda4aaac3081785</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_choice_settle_gaps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad665999158a0dd550e47f12b8a5d0ebb</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>HrvConfig</type>
      <name>hrv_config_from</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3d0ac8fe412d61e81ca5617a9beac368</anchor>
      <arglist>(HrvSettings picks)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_log_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga50ef6e3a945c258e4fc83bb1929a83da</anchor>
      <arglist>(HrvLog *log)</arglist>
    </member>
    <member kind="function">
      <type>HrvState</type>
      <name>hrv_log_state_of</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf48d364de1b0985d9d0206b1023922a7</anchor>
      <arglist>(int motion_score, int steps, uint16_t still_mg, uint16_t walk_steps)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_counts</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga248f18e06ef62e0e1d10e772f767a5b9</anchor>
      <arglist>(HrvState state, HrvCount count)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_log_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae0bb96d786cefdddabe9708b30b409c5</anchor>
      <arglist>(HrvLog *log, int ms, uint32_t now_min, int32_t day, int minute_of_day, HrvState state, bool asleep)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_roll_day</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9f583fc30f55e7e82457e3fef5bbeb7b</anchor>
      <arglist>(HrvLog *log, int32_t day)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_log_count</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa5780e28f269349f66933da35d0ba821</anchor>
      <arglist>(const HrvLog *log)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_get</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac6bf1a23fcf5966f02387bc150c8a9fd</anchor>
      <arglist>(const HrvLog *log, int back, int *ms, uint32_t *at_min, uint8_t *flags)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_log_hour_avg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3f51dbfb1a7c497a93a39bf61faa7ee5</anchor>
      <arglist>(const HrvLog *log, int hour)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_log_today</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2361e1061a377a432e5ef300f78e6b4c</anchor>
      <arglist>(const HrvLog *log, int *low_ms, int *avg_ms, int *high_ms)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_log_night_avg</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0ea30c8342186116f4422246ff53b6ca</anchor>
      <arglist>(const HrvLog *log)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_log_last</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga484d26e50432a4d931eb57316576def6</anchor>
      <arglist>(const HrvLog *log, HrvState state, int *ms, uint32_t *at_min)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_motion_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga90849b5fc07cff2b120dc7dfc1785796</anchor>
      <arglist>(HrvMotion *motion)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_motion_push</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2d089c1610381c0c18606831554fae28</anchor>
      <arglist>(HrvMotion *motion, int16_t x_mg, int16_t y_mg, int16_t z_mg)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_motion_score</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7b2736ae74a9625bc123d925774616fb</anchor>
      <arglist>(const HrvMotion *motion)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_motion_cannot_pass</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga926738e9460f83ceedca4e1075a3595e</anchor>
      <arglist>(const HrvMotion *motion, uint16_t max_mg, uint32_t max_samples)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_run_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga820f7ded1182d953adac970b65798571</anchor>
      <arglist>(HrvRun *run)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_run_push</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae74b9acde0c1bb0a850ee1b2f8763e58</anchor>
      <arglist>(HrvRun *run, uint16_t ppi_ms, uint32_t now_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_run_quiet</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5a9fade553546533a99efde079418e37</anchor>
      <arglist>(const HrvRun *run, uint32_t now_sec)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_run_finish</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2f4bc4b0a4b9727d00dbd5a5a4571a81</anchor>
      <arglist>(HrvRun *run)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_reading_stale</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga694e9c38004c250485939cbf5c33ea1f</anchor>
      <arglist>(uint32_t measured_at, uint32_t now_sec, uint16_t period_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_should_ask</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga63af7759a1aab1ce49fad20c956816f2</anchor>
      <arglist>(bool sampling, uint32_t gap_at, uint32_t asked_at, uint32_t now_sec, uint16_t period_sec)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>hrv_hold_over</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga10fae5233f760fb6787caa3e0876836c</anchor>
      <arglist>(uint32_t held_since, uint32_t now_sec)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>hrv_settle_gaps</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3ec53ad7f3196535760825f02dc2611f</anchor>
      <arglist>(uint16_t asked)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>hrv_age_text</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6b48c51188eadfd97109362b79f6e8db</anchor>
      <arglist>(char *out, size_t n, uint32_t at_min, uint32_t now_min)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>hrv_shown</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4f7b3bca9e1d0dc1c77b8afcc4fc84a9</anchor>
      <arglist>(const HrvLog *log, int current_ms, HrvCount count, uint32_t now_min, char *after, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>minute_window_first_slot</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf7d993bee5b11fc9f9ea5918d9f7d991</anchor>
      <arglist>(time_t first_min, time_t end_min, int minutes)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>step_hours_settled</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga998d8f2fe2b302cdff2610abd009f245</anchor>
      <arglist>(int cur_hour, int cur_min)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int16_t</type>
      <name>read_i16_le</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3fd54f4514af9738e081706d21fd44bc</anchor>
      <arglist>(const uint8_t *p)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int32_t</type>
      <name>read_i32_le</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7ac2e494355ca66ce8ec8bbd881e90e9</anchor>
      <arglist>(const uint8_t *p)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>callback_list_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaed0238885522c47e90f7a547719983bc</anchor>
      <arglist>(CallbackList *list, CallbackListFn cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>callback_list_remove</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa1d38a3ffb6ab6b59cb850fbef1bbc60</anchor>
      <arglist>(CallbackList *list, CallbackListFn cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>callback_list_fire</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6b4dbe785f6d28d845b326a152444ddd</anchor>
      <arglist>(const CallbackList *list)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static LinkChange</type>
      <name>link_change_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac9b21726fd911bc2a4498ef0472e0b02</anchor>
      <arglist>(LinkState *state, bool connected)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>layout_parse_int</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6de1604c8d0aab3e3a3226dccb171cce</anchor>
      <arglist>(const char **cursor)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>layout_has_any_block</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadb8a7e98c9c67c5167942ae96433c21f</anchor>
      <arglist>(const char *layout, int type_count)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>pct_of</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0fa2f5ff0207c0179c689d0277bdfffd</anchor>
      <arglist>(int value, int goal)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>clamp_int</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2a3f6820b74bffadc7d6f3b88eb4916d</anchor>
      <arglist>(int value, int lo, int hi)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>segment_width</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac01ee128d72ea0af440967d27c4de224</anchor>
      <arglist>(int total, int gap, int count)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>fraction_px</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga9ed357804da26e96f0ae19aa3d02873f</anchor>
      <arglist>(int total, int num, int den)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>segments_filled</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5e3c99e7f2fade51632dd8aa3f3988f0</anchor>
      <arglist>(int level, int segments)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>plot_y</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadc6c8c4764edd2d25babbc4689eaa73b</anchor>
      <arglist>(int y0, int height, int lo, int hi, int value)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>series_range</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4260de92aa2412a987a0d0ee799d5406</anchor>
      <arglist>(const uint8_t *samples, int count, uint8_t no_sample, int *lo, int *hi, int *last)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>series_max_u16</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8cc817ecf16f05e721472b4f6714943a</anchor>
      <arglist>(const uint16_t *values, int count)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>raise_look_reset</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gabe26f41c80eaf6bf8dde456e1551f244</anchor>
      <arglist>(RaiseLook *look)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>raise_look_set_delay</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad571560799af6a77fbb0010c549ae550</anchor>
      <arglist>(RaiseLook *look, uint8_t delay)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>raise_look_take</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacf70ea68167f818483973ec794b6b131</anchor>
      <arglist>(RaiseLook *look, int32_t x, int32_t y, int32_t z, bool vibrated)</arglist>
    </member>
    <member kind="function">
      <type>Role</type>
      <name>role_pick</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga402c61aef6b17ca699ea0d42ebe1f1c8</anchor>
      <arglist>(bool quiet_on, bool quiet_set, bool night_on, bool night_set)</arglist>
    </member>
    <member kind="function">
      <type>Role</type>
      <name>role_now</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8210d6d587cdd2b5cdd8013fe33a6831</anchor>
      <arglist>(int mode, int now, int rise, int set, int fixed_start, int fixed_end, bool quiet_on, bool quiet_set, bool night_set)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>setup_code_numbers</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga97845522524acfc9dce19e8047eda644</anchor>
      <arglist>(const char **cursor, const int *limits, int count, char end, uint8_t *out)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static SettingsMessageKind</type>
      <name>settings_preview_kind</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga7cba1638d53fdcbacf6bcc9591c4f9b7</anchor>
      <arglist>(bool preview_sent, int32_t preview_value, bool fresh_sent)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static SettingsPreviewAction</type>
      <name>settings_preview_take</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga65b98d0881a07bade330f3d44b43f028</anchor>
      <arglist>(SettingsPreview *preview, SettingsMessageKind kind, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>settings_preview_expired</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf58bfa742e6e2513261f422a206f85e3</anchor>
      <arglist>(const SettingsPreview *preview, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static SettingsPreviewAction</type>
      <name>settings_preview_timeout</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab5be3bb82bf67d505131ad5370978344</anchor>
      <arglist>(SettingsPreview *preview, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>settings_preview_holds_readings</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4cc690a6c2ccb6f7854f6127c1794b29</anchor>
      <arglist>(const SettingsPreview *preview)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>cstring_fit</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga48dcd72e49fa122dc562f64605efdc75</anchor>
      <arglist>(char *dst, const char *src, size_t size)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>cstring_fit_same</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga13d8bf38f7877df6836f074354b4bcb9</anchor>
      <arglist>(const char *current, const char *value, size_t size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>copy_bounded</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2d2900400e9b136d9d176de8838c52a4</anchor>
      <arglist>(char *dst, uint8_t cap, const uint8_t *src, uint8_t len)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>cstring_fit_whole</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga15cc96da8c311ff0c15ef54d77fc0540</anchor>
      <arglist>(char *dst, const char *src, size_t size)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>cstring_is_clean</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6334eca7eb0a33cdf25b1bb9060afa35</anchor>
      <arglist>(const char *s, uint16_t size)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>cstring_setting_is_clean</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga58af7628a1a740a9fb7a220b3a472c22</anchor>
      <arglist>(const char *s, uint16_t size, const char *default_str)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>number_group</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga3633a279bf5254234b2a8549d98e80de</anchor>
      <arglist>(char *buffer, size_t size, int value)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_int_or_dash</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga145e042f4414e0854e809ac7c7b086ca</anchor>
      <arglist>(char *buffer, size_t size, int value, const char *fmt)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_scaled</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga013d317efc15cf0d64a159e295a11b77</anchor>
      <arglist>(char *buffer, size_t size, int value, uint8_t places, size_t width)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_hundredths</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafa9f63d99d2011c46da1397b798fc529</anchor>
      <arglist>(char *buffer, size_t size, int value)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fmt_pct_signed</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad8460f42bd55675f97ac3b2feae4fde0</anchor>
      <arglist>(char *buffer, size_t size, int value)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>text_to_upper</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0f128dcb6dbe22caba62e2b47c1da00a</anchor>
      <arglist>(char *s)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>font_slots_put</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae543e3b227da62b3b310c4c08d6190da</anchor>
      <arglist>(const FontSlots *slots, int id, void *handle, bool owned)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>font_slots_load</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gada066b8fbc1e5c66d9251183dddc6d33</anchor>
      <arglist>(const FontSlots *slots, uint32_t *resources, int id, uint32_t resource, FontSlotLoad load)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>font_slots_swap</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga8675d6c21e94528034c37ff0d7a3f667</anchor>
      <arglist>(const FontSlots *slots, uint32_t *resources, int id, uint32_t resource, FontSlotLoad load, FontSlotUnload unload)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>font_slots_unload_all</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga46e2dae0d43b28c2a98befa1aa8cb299</anchor>
      <arglist>(const FontSlots *slots, FontSlotUnload unload)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>icon_pack_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafdbbfc4c3d85edb1b1e21aed76b84176</anchor>
      <arglist>(const uint8_t *entry, uint32_t pack_size, PackedIcon *icon)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>paint_area_empty</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaab62b6d766c49b759c3fb4fcdb060817</anchor>
      <arglist>(PaintArea area)</arglist>
    </member>
    <member kind="function">
      <type>PaintArea</type>
      <name>paint_area_around</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf4537c839547f8d109dde62eb73771e9</anchor>
      <arglist>(PaintArea first, PaintArea second)</arglist>
    </member>
    <member kind="function">
      <type>PaintArea</type>
      <name>paint_area_spread</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga4307fde6efed745639a74a86ccd35612</anchor>
      <arglist>(const PaintArea *frames, const PaintArea *changed, PaintArea *wipe, uint8_t count)</arglist>
    </member>
    <member kind="function">
      <type>size_t</type>
      <name>pixel_runs_pack</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga28301f45dc9e265011be80692f58fcf0</anchor>
      <arglist>(const uint8_t *row, int width, uint8_t *out)</arglist>
    </member>
    <member kind="function">
      <type>const uint8_t *</type>
      <name>pixel_runs_unpack</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa83bd17996e755add72b64a40192b3fa</anchor>
      <arglist>(const uint8_t *runs, uint8_t *row, int width)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>ring_letter_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gab22817af725be7ae9636f21c1e023bd2</anchor>
      <arglist>(const uint8_t *block, size_t length, RingLetter *out)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_letter_place</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad52ddfc610e1774737affd9fdcd1eac8</anchor>
      <arglist>(const RingLetter *letter, RingSpot spot, RingPoint *placed)</arglist>
    </member>
    <member kind="function">
      <type>size_t</type>
      <name>ring_cover_stride</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga37f6917c1505144bb0c81e215f98479f</anchor>
      <arglist>(int width)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>ring_cover_at</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad24c53ddc4ec71440862bb9a2f250792</anchor>
      <arglist>(const RingCover *picture, int column, int row)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_letter_cover</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad7789687639eb7721352ba1222daf84d</anchor>
      <arglist>(RingCover *picture, const RingLetter *letter, const RingPoint *placed, bool bold, uint8_t *hits)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>distance_unit</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadad9778fe90b71058c77ee83f2f26e2e</anchor>
      <arglist>(bool miles)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>distance_format_value</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga93901c7cecf40133c250e13cf5cdb4bd</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>distance_format</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gadf1a4e77db17b89d4d0e81dc25c9bcf2</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>wind_from_kmh</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga56c983dede8e0be266f38d389a62c371</anchor>
      <arglist>(int kmh, WindUnit unit)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>wind_unit_label</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafd0dc1755ed3d4dd661c56e5c498e84d</anchor>
      <arglist>(WindUnit unit)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wind_format</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga723b35e95ff38cbb95a41fdda886eef4</anchor>
      <arglist>(char *out, size_t n, int kmh, WindUnit unit, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>forecast_hours_past</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga39e6efbba632aacf61875379354b1c38</anchor>
      <arglist>(int32_t seconds_into_strip, uint8_t step_hours, uint8_t count)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>forecast_days_past</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2f750b53c34d89db9ce79a2a252ebf02</anchor>
      <arglist>(int days_since_first, uint8_t count)</arglist>
    </member>
    <member kind="function">
      <type>UvBand</type>
      <name>uv_band</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad6f91a09bcfc296da7c32fe552d9999b</anchor>
      <arglist>(int uv)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>uv_band_short_name</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga794ee07e02945524a05f36a787b60717</anchor>
      <arglist>(UvBand band)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>weather_reading_apply</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga2b36f0d71ccc983475ea5fa5e919e585</anchor>
      <arglist>(WeatherState *state, const WeatherMessage *msg, const WeatherClock *clock)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_reading_convert_temp</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga92142e4b7daf9d7aa1a88b8aa76b3740</anchor>
      <arglist>(int value, bool to_fahrenheit)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_reading_convert</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6fcabd81132c73ba225beaf6f035fe5c</anchor>
      <arglist>(WeatherState *state, bool to_fahrenheit)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_temp_text</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga84cd5f0860c26c6921600c1f5dd21c04</anchor>
      <arglist>(char *out, size_t n, int temp, char unit)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_high_low_text</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga24b9236e9e8351e34ad56de28906bc29</anchor>
      <arglist>(char *out, size_t n, int high, int low)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>wind_bearing</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaf6fadf25dfa1b520911598ccade94119</anchor>
      <arglist>(const char *dir)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>wind_lean</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga357ae2f2cfb0a32380b717e9a8ac6ce8</anchor>
      <arglist>(int bearing)</arglist>
    </member>
    <member kind="function">
      <type>WxCond</type>
      <name>wx_cond_parse</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga05e157aa912339869db64fa7a0f4af98</anchor>
      <arglist>(const char *token, bool *night)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wx_label_short</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga174ee20c1de042aac051cdc44dc9847a</anchor>
      <arglist>(char *out, size_t n, const char *condition)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>calendar_wire_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gafd03d47d8eb87604abcd082423036833</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, CalendarStrip *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>coords_look_real</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga11b6bfbd1863803faf31b81bdea9ef1f</anchor>
      <arglist>(const char *lat, const char *lon)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_art_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae8a9666ccb603e39635bae61e6cd080c</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, MusicArt *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_track_set</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacfcf657cc8e3fec58597ccf478164315</anchor>
      <arglist>(MusicTrack *track, const char *title, const char *artist, bool playing)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_track_has</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga742467746b72e45dfda1d5862875bf76</anchor>
      <arglist>(const MusicTrack *track)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>phone_level_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga77ee9672eb59f523d0871ebda12fd0a3</anchor>
      <arglist>(int32_t sent)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_panels_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga168ca6938eac5062c57e3ade1e869fde</anchor>
      <arglist>(const char *text, ReadingsPanels *out)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>readings_panel_shown</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gacd7dce68e8449f8bd5b4b06ea430d177</anchor>
      <arglist>(const ReadingsPanelPlace *panel, int room)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>readings_reason</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gad37b98a5818d9796e971cd5ed50a68b3</anchor>
      <arglist>(uint8_t kind, bool complication)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_note_split</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga49906dcdec32891d8107de5b5d818db7</anchor>
      <arglist>(const char *note, char of_line[READINGS_NOTE_LEN], char word[READINGS_NOTE_LEN])</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_panel_slots_add</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga6aeb0fad1447aa58629b8b5caa124558</anchor>
      <arglist>(ReadingsPanelSlots *slots, const ReadingsPanelPlace *panel, int room, bool icon)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>readings_panel_slots_iconless</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae0716a257700d58bfe60caf472d2550f</anchor>
      <arglist>(const ReadingsPanelSlots *slots)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>readings_wire_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga89f399afb228db4b4321ccdc70e084ee</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, ReadingSlot *slots, uint8_t cap, uint8_t *count, char(*notes)[READINGS_NOTE_LEN])</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>readings_icon_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5b5f8086825616f154c40df4d49eb79c</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, ReadingIcon *out)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>readings_wire_ask</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga14e5f1b3af7716b2ad01c64d9bcd199e</anchor>
      <arglist>(uint16_t mask, int icon_w, int icon_h, bool fresh)</arglist>
    </member>
    <member kind="function">
      <type>ReadingShows</type>
      <name>readings_slot_shows</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga0834e2b268c3e18f403506b7e54a55cd</anchor>
      <arglist>(const ReadingSlot *slot, bool *with_unit)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>stock_wire_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gae1861f0f7c4dd773b2bf996c4755902f</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, bool has_places, StockStrip *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>weather_hourly_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaa8a79a3914a591d37a2080d4a9c2dd86</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, WeatherHourly *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>weather_daily_decode</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gac4fcf3a860dea22cf18924b3c4783405</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, WeatherDaily *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>wire_bitmap_read</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga5ce9663a213d9001cfdfc7d3e8451e2a</anchor>
      <arglist>(const uint8_t *buf, uint16_t len, uint8_t side_max, uint8_t colours_max, WireBitmap *out)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wire_bitmap_copy_rows</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga79d184da18f4032106b6d8720d14a7a6</anchor>
      <arglist>(const WireBitmap *bitmap, uint8_t *dst, uint16_t dst_row_bytes)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int32_t</type>
      <name>wire_int_or</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaac313f9ba01fb8da75be8388287f9a7a</anchor>
      <arglist>(bool is_signed, uint16_t length, const uint8_t *value, int32_t fallback)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>wire_cstring_terminated</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>ga700d7a3380b25b5472c1b580502b9b3e</anchor>
      <arglist>(const char *s, uint16_t length)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int32_t</type>
      <name>wire_digits_or</name>
      <anchorfile>group__lib__core.html</anchorfile>
      <anchor>gaed7baf2dfca7dd9ada03434d0777b788</anchor>
      <arglist>(const char *text, int32_t fallback)</arglist>
    </member>
  </compound>
  <compound kind="group">
    <name>lib_io</name>
    <title>Data In and Out</title>
    <filename>group__lib__io.html</filename>
    <file path="src/c/pebble/io/appmessage/">appmessage.c</file>
    <file path="src/c/pebble/io/appmessage/">appmessage.h</file>
    <file path="src/c/pebble/io/appmessage/">appmessage_features.h</file>
    <file path="src/c/pebble/io/appmessage/">appmessage_stores.h</file>
    <file path="src/c/pebble/io/">long_text.c</file>
    <file path="src/c/pebble/io/">long_text.h</file>
    <file path="src/c/pebble/io/">outbox_queue.h</file>
    <file path="src/c/pebble/io/">readings_kept.c</file>
    <file path="src/c/pebble/io/">readings_kept.h</file>
    <file path="src/c/pebble/io/">tuple_read.c</file>
    <file path="src/c/pebble/io/">tuple_read.h</file>
    <class kind="struct">LongText</class>
    <class kind="struct">OutboxJob</class>
    <class kind="struct">OutboxQueue</class>
    <class kind="struct">[struct].s_handlers</class>
    <member kind="define">
      <type>#define</type>
      <name>LONG_TEXT_CAP_MAX</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga342e9f4df8f2a749f12bfd1dba4a05b3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>LONG_TEXT_PIECE</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga60090379793fde38cbbcf0aeeb7c4ee3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>OUTBOX_PHONE_SLOTS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gadaf079e1656e97a39ec7774e22eb9703</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>OUTBOX_MUSIC_SLOTS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga96bed56e5b3532f2e5e466e3270c88c3</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>OUTBOX_CRYPTO_SLOTS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga2ae89e5840ceb52b80e66a2f58beb43b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>OUTBOX_READINGS_SLOTS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3750e442c6dc44c69e82ec03a385c677</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>OUTBOX_QUEUE_MAX</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gacb075235dabec7bf871cfc5698a42526</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>SettingsChangedHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaa75e1339172964d75887a1c2b7b464fe</anchor>
      <arglist>(bool time_or_date_changed)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>WeatherHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga5e383acfcc7c48eb2dd8caac176bf5cb</anchor>
      <arglist>(const WeatherMessage *msg)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>CoordsHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga59b6055d84a446d8b469ba7ef8883030</anchor>
      <arglist>(const char *lat, const char *lon)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>UnitChangedHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga6fb408316f6f72341bf67751cdbd36d9</anchor>
      <arglist>(bool fahrenheit)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>StockStripHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaad5cc31baad613ac137e95653cdab162</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>CalendarStripHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaea56a19672a4978e838e9d0a8753405b</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>PhoneBatteryHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab43d16e4f4337a52a7e9d4befa90b848</anchor>
      <arglist>(int level)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>MusicHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga91efba350e00e340bfd106ee9aff0238</anchor>
      <arglist>(const char *title, const char *artist, bool playing)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>MusicNoPluginHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gad9e878bfeda433149797d8e0547f4c6e</anchor>
      <arglist>(bool no_plugin)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>MusicArtHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3abd6ef7d9cd8ce0d218fd9e848ea8f7</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>ReadingsHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaf0c789f90102b932af89ddc0304610f6</anchor>
      <arglist>(const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>InboxCompleteHandler</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaae586b1981cefa58e0284ec05e167205</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>LongTextReceiver</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga0f8e59f3f412d280af3f7e20dff33fd1</anchor>
      <arglist>(const char *text)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>LongTextProvider</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga9b2a1b8b90fa7cf1728ca359af72042c</anchor>
      <arglist>(char *out, size_t size)</arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>OutboxKind</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga247b62ae1a0fa87cef6e3e8b7f738f17</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_NONE</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a7d25a430a1d15cc7f34d60d396174dc8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_WEATHER</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17ab990da3519ee9e75a966f64b2a9fde49</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_SETTINGS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a761144dce82352e049fa8cf0c4817b1c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_FRESH</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a4abf64336b0b394adc142475e4687010</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_STOCK</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a1f1d2bff0cb91b1bde99a9eef0459e14</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_CALENDAR</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a2061a1a93d2450838ff186868e6b3345</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_PHONE</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17ad6a78861619811337738c08f22a0b1e2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_MUSIC</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a5d61cb24ce9b5121048d838f523ae81f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_CRYPTO</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a451f37dfc9dc5e2d1e57ba5ddbf59c08</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>OUTBOX_READINGS</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gga247b62ae1a0fa87cef6e3e8b7f738f17a31c1c24e315d8733e64617dfcb5a72b4</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_settings_changed</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gad9d1d40d059728d240df1d07fd713323</anchor>
      <arglist>(SettingsChangedHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_set_long_text</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga678097ce4bd264a3488b7aa2e029d35b</anchor>
      <arglist>(uint32_t key, uint16_t cap, LongTextProvider provider, LongTextReceiver receiver)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_open</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab954f122b1dd5b44dfd5bda314c53831</anchor>
      <arglist>(uint32_t inbox_size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_weather</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaf552756e4da1e1818775bb984bdd36c0</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_weather</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga8760e9417f2f894915a0950dc1fdab07</anchor>
      <arglist>(WeatherHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_coords</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7c64814ef2b8dcd4ee38743e31fb58d2</anchor>
      <arglist>(CoordsHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_unit_changed</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab58b5b73b9f4c46fa2b249e2378b71b3</anchor>
      <arglist>(UnitChangedHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_stock_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga45a5f177aabba862b779b38b5b4ed288</anchor>
      <arglist>(StockStripHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_crypto_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7d22a751e2606b77361fc71c605b3aa7</anchor>
      <arglist>(StockStripHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_calendar_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga1ab2899a032be1fe4ab307e70f8bf3cd</anchor>
      <arglist>(CalendarStripHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_phone_battery</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga067bf9e32b6a13413d5157b17e86147c</anchor>
      <arglist>(PhoneBatteryHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_music</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga757a519d948bf39e5414b62761c20593</anchor>
      <arglist>(MusicHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_music_no_plugin</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga19d4f00dc65f9c0b71a0335f87d10068</anchor>
      <arglist>(MusicNoPluginHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_music_art</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga4ae46c9fecd1398f3fcf16d666ba2c4f</anchor>
      <arglist>(MusicArtHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_readings_strip</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gab9e3dd2b2fb3fc623b342bd2aea47d0c</anchor>
      <arglist>(ReadingsHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_on_readings_icon</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gadd7af28906be5ced02827dd0d6b9b345</anchor>
      <arglist>(ReadingsHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>appmessage_settings_previewing</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga264501de18e2783cc7971893ee5c3707</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_add_inbox_complete</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga502ebf1b6d9c87b77f5f708cd7424f86</anchor>
      <arglist>(InboxCompleteHandler cb)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_stock</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gac7dbcd76bf92e5bbf684d2c9849b5ebf</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_stock</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga71a8198da675ba8f53d017e5b94bd2c4</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_calendar</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gac18380f0c5fdc613452b569ef4d88c35</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_phone</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga65ada3fd289956eb8297c91927fad985</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_phone</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga10253f63237c35a8ab75a86fea4f8554</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_crypto</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaab577472f4f9a4e74bee153be6c4784e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_crypto</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga37d2b8d14e84c4566e3f98d5086d4a11</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_music</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga9c7f2e2781d3b6f639b9ce19a5628a1f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_release_music</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7c1c49ecbcf5bf2f810e31d8ec5c45ed</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>appmessage_request_readings</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga9fa33249eb89698468cefbf4eed06354</anchor>
      <arglist>(uint32_t ask)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_set</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga0cb475e40797328cd99e356a3412e8c5</anchor>
      <arglist>(LongText *slot, uint32_t key, uint16_t cap, LongTextProvider provider, LongTextReceiver receiver, bool opened)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_fits</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga8d4c5f00c23e024894270391fb1f75aa</anchor>
      <arglist>(uint32_t text_bytes, uint32_t reply_bytes, uint32_t outbox_max, uint32_t inbox_room)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_take</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaae1355b5a8b3c867d0d96329f76343c7</anchor>
      <arglist>(uint32_t text_bytes, uint32_t *reply_bytes, uint32_t outbox_max, uint32_t *inbox_left)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>long_text_held</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gafe9a63bc1dca334c9b7e8a191ad638d9</anchor>
      <arglist>(const LongText *slot, char *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>long_text_arrived</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gae41cbb38ef15413be76eead3aa97d4f5</anchor>
      <arglist>(const LongText *slot, const char *text)</arglist>
    </member>
    <member kind="function">
      <type>size_t</type>
      <name>long_text_piece</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaec48e2f73e62d0f4d95e0662ceff1b0c</anchor>
      <arglist>(const char *text, uint8_t index, const char **start)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_busy</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga2c94fc09107a6527a82ec145fd784a9d</anchor>
      <arglist>(const OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_holds</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3a9da78397613b68ff0e70fd4b993fc4</anchor>
      <arglist>(const OutboxJob *jobs, int count, OutboxKind kind)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_append</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaf73ae5a76593fd065f11695828467c63</anchor>
      <arglist>(OutboxQueue *outbox, OutboxKind kind, int retries)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_pending</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga6f6fa750435ac4704bb55298be9b7e27</anchor>
      <arglist>(const OutboxQueue *outbox, OutboxKind kind)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_push</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga219aad77cbe9215d9c3cd1aacd33a457</anchor>
      <arglist>(OutboxQueue *outbox, OutboxKind kind, int retries)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_queued</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga61f141d0e03b5998406b6e8ba6001f37</anchor>
      <arglist>(const OutboxQueue *outbox, OutboxKind kind)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_unwritten</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3cce5694e5e68786ffd45d9cbda6c365</anchor>
      <arglist>(const OutboxQueue *outbox, OutboxKind kind)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>outbox_push_changed</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga0a47c1a67c21a2a9d395230901f44f42</anchor>
      <arglist>(OutboxQueue *outbox, OutboxKind kind, int retries)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>outbox_pop_front</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gaa5025f0a1f281cb9b6b3f74c2a7f7481</anchor>
      <arglist>(OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>outbox_take_head</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga821df0e180a04bb345ca338f3d6829e4</anchor>
      <arglist>(OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static OutboxJob</type>
      <name>outbox_release</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>gabf4958a2b2c2b9310e9c3dde7d76e18d</anchor>
      <arglist>(OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>outbox_hold_failed</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga1a93146eec16ce495449829a38274d31</anchor>
      <arglist>(OutboxQueue *outbox, OutboxJob job)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static int</type>
      <name>outbox_retry_pass</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga66fb285ede9868f85fbaa10fe36ebbba</anchor>
      <arglist>(OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>outbox_clear</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga7a65d4b95956b231936a0de61759fca9</anchor>
      <arglist>(OutboxQueue *outbox)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_kept_write</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga172d5742b284c2171c60196e1d950913</anchor>
      <arglist>(char *out, size_t size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_kept_store</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga68667765b0c93de46f14769cc5999a44</anchor>
      <arglist>(const char *text)</arglist>
    </member>
    <member kind="function">
      <type>int32_t</type>
      <name>tuple_int_or</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga2efbc3a4f1c2f061db644fae33148a15</anchor>
      <arglist>(const Tuple *tuple, int32_t fallback)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>tuple_str_or</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga86dd1adef099205e5eb8c1d52b03ce96</anchor>
      <arglist>(const Tuple *tuple, const char *fallback)</arglist>
    </member>
    <member kind="function">
      <type>int32_t</type>
      <name>tuple_number_or</name>
      <anchorfile>group__lib__io.html</anchorfile>
      <anchor>ga3d6f1eecd7cf908b32fe3f73a2b428a7</anchor>
      <arglist>(const Tuple *tuple, int32_t fallback)</arglist>
    </member>
  </compound>
  <compound kind="group">
    <name>lib_stores</name>
    <title>Stores</title>
    <filename>group__lib__stores.html</filename>
    <file path="src/c/pebble/io/stores/">calendar_store.c</file>
    <file path="src/c/pebble/io/stores/">calendar_store.h</file>
    <file path="src/c/pebble/io/stores/">crypto_store.c</file>
    <file path="src/c/pebble/io/stores/">crypto_store.h</file>
    <file path="src/c/pebble/io/stores/">health_hr_day.c</file>
    <file path="src/c/pebble/io/stores/">health_hr_history.c</file>
    <file path="src/c/pebble/io/stores/">health_hrv.c</file>
    <file path="src/c/pebble/io/stores/">health_hrv.h</file>
    <file path="src/c/pebble/io/stores/">health_step_history.c</file>
    <file path="src/c/pebble/io/stores/">health_store.c</file>
    <file path="src/c/pebble/io/stores/">health_store.h</file>
    <file path="src/c/pebble/io/stores/">health_store_parts.h</file>
    <file path="src/c/pebble/io/stores/">location_store.c</file>
    <file path="src/c/pebble/io/stores/">location_store.h</file>
    <file path="src/c/pebble/io/stores/">music_store.c</file>
    <file path="src/c/pebble/io/stores/">music_store.h</file>
    <file path="src/c/pebble/io/stores/">phone_store.c</file>
    <file path="src/c/pebble/io/stores/">phone_store.h</file>
    <file path="src/c/pebble/io/stores/">quote_store.c</file>
    <file path="src/c/pebble/io/stores/">quote_store.h</file>
    <file path="src/c/pebble/io/stores/">readings_store.c</file>
    <file path="src/c/pebble/io/stores/">readings_store.h</file>
    <file path="src/c/pebble/io/stores/">stock_store.c</file>
    <file path="src/c/pebble/io/stores/">stock_store.h</file>
    <file path="src/c/pebble/io/stores/">store_cadence.c</file>
    <file path="src/c/pebble/io/stores/">store_cadence.h</file>
    <file path="src/c/pebble/io/stores/">store_fetch.c</file>
    <file path="src/c/pebble/io/stores/">store_fetch.h</file>
    <file path="src/c/pebble/io/stores/">store_persist.c</file>
    <file path="src/c/pebble/io/stores/">store_persist.h</file>
    <file path="src/c/pebble/io/stores/">store_poll.c</file>
    <file path="src/c/pebble/io/stores/">store_poll.h</file>
    <file path="src/c/pebble/io/stores/">store_sum.c</file>
    <file path="src/c/pebble/io/stores/">store_sum.h</file>
    <file path="src/c/pebble/io/stores/">system_store.c</file>
    <file path="src/c/pebble/io/stores/">system_store.h</file>
    <file path="src/c/pebble/io/stores/">time_store.c</file>
    <file path="src/c/pebble/io/stores/">time_store.h</file>
    <file path="src/c/pebble/io/stores/">weather_store.c</file>
    <file path="src/c/pebble/io/stores/">weather_store.h</file>
    <class kind="struct">CalendarConfig</class>
    <class kind="struct">CalendarSeed</class>
    <class kind="struct">CryptoConfig</class>
    <class kind="struct">CryptoSeed</class>
    <class kind="struct">HealthPart</class>
    <class kind="struct">HealthConfig</class>
    <class kind="struct">HealthSeed</class>
    <class kind="struct">LocationConfig</class>
    <class kind="struct">LocationSeed</class>
    <class kind="struct">MusicConfig</class>
    <class kind="struct">MusicSeed</class>
    <class kind="struct">PhoneConfig</class>
    <class kind="struct">PhoneSeed</class>
    <class kind="struct">QuoteKind</class>
    <class kind="struct">QuoteBlob</class>
    <class kind="struct">QuoteStore</class>
    <class kind="struct">ReadingsConfig</class>
    <class kind="struct">ReadingsSeed</class>
    <class kind="struct">StockConfig</class>
    <class kind="struct">StockSeed</class>
    <class kind="struct">StoreFetch</class>
    <class kind="struct">StorePoll</class>
    <class kind="struct">SystemConfig</class>
    <class kind="struct">SystemSeed</class>
    <class kind="struct">WeatherConfig</class>
    <class kind="struct">WeatherSeed</class>
    <class kind="struct">[struct].s_state</class>
    <class kind="struct">[struct].s_window</class>
    <class kind="struct">[struct].s_hours</class>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_HR_SENSOR</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0736746982e40115c0c7a4185694247d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_HRV_BUILT</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabaab0935c09eb64241a94e5b15c15bdc</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_HR_HISTORY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf58a7b0cae4bb710b1c4834cd90df0ba</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_STEP_HISTORY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf48ed118c83053074b953aa994ace230</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HEALTH_HR_DAY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5f959c79f659728bb1df249db66cefaf</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_CADENCE_MAX</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga60f6d598b8ff59f299aa4ded2e48b695</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_READING_SIZE</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga50fd63663c9be7ae50341d6862e04150</anchor>
      <arglist>(state, stamp)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SYSTEM_STORE_LINK_LISTENERS</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga044906e8d85678918c89df0b7a7c186e</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SYSTEM_STORE_LINK_LISTENERS_MAX</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga24d96da396a63cf88dcbe38cbc7cb537</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WEATHER_SEED_EMPTY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gae0d84f2727ec304e5376009e5f7dcd18</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>struct HealthPart</type>
      <name>HealthPart</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga23f35f535d443dacbf52ac58dde0b22c</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>struct HealthConfig</type>
      <name>HealthConfig</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga70156b27716f66602b46ccb5449a0e84</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>struct HealthSeed</type>
      <name>HealthSeed</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gae837bb856deb22a451dd505b6c72e844</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>MinuteRecordFn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga67ca3e59cfbc387a8cc491a82a19a3a5</anchor>
      <arglist>(int hour, const HealthMinuteData *record, void *context)</arglist>
    </member>
    <member kind="typedef">
      <type>void(*)</type>
      <name>BtVibePolicy</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga96c4cb6d425115a65f787896786b232f</anchor>
      <arglist>(bool connected)</arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>HealthShown</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab0d3ba0dbed5acd44b6976a4bbe3b1f2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HEALTH_SHOWS_HEART_RATE</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ggab0d3ba0dbed5acd44b6976a4bbe3b1f2a6daf9216188ec237ec07cb74859e48b5</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HEALTH_SHOWS_HR_HISTORY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ggab0d3ba0dbed5acd44b6976a4bbe3b1f2a5cb638cd3e8d98dcc9aa616a7bf714d5</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HEALTH_SHOWS_STEP_HISTORY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ggab0d3ba0dbed5acd44b6976a4bbe3b1f2a973b7fa6edfe36dbd13295ce44a67949</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HEALTH_SHOWS_HR_DAY</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ggab0d3ba0dbed5acd44b6976a4bbe3b1f2ab38edd30126937ae603421f0df486932</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>HEALTH_SHOWS_ALL</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ggab0d3ba0dbed5acd44b6976a4bbe3b1f2ab4656a2da84f7ae907f43d92d92bf4bb</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>calendar_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad9d0b53b9a4f189dd3a591801401ec35</anchor>
      <arglist>(CalendarConfig cfg, const CalendarSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>calendar_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga83e9c3f206ad5ced9e3d6c50cb0fa96b</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const CalendarStrip *</type>
      <name>calendar_store_strip</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabbe75636f8fd3bbc25e5907b8b703478</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const CalendarEvent *</type>
      <name>calendar_store_event</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3b326a92ec3b996da7b21ffe32934106</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>calendar_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga53bd3d81fba50d07ccee2739d53c22ae</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>crypto_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf85e9c16b24f3a8c7e4417b9df7f2ede</anchor>
      <arglist>(CryptoConfig cfg, const CryptoSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>crypto_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga347929caeda59a05cbfeee3a0c3710f8</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const StockSlot *</type>
      <name>crypto_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0e2dd63c14df31851de4d12c7219ed90</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_start</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga380739d2f6003826a6e159375934b755</anchor>
      <arglist>(const HealthConfig *cfg, const HealthSeed *seed, void(*changed)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_set</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga6462e1a4d3589ef53b5951b2df5ec510</anchor>
      <arglist>(const HrvConfig *hrv)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_on_gap</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga223234c2f0122059fd1706b2ff12e987</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_poll</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga364caae9b733dea62975ada41d355328</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_hrv_stop</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaeb21c567d464de358f3f62a99315af26</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_hrv_ms</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0ac4ace78fa451b80f418f1c9dbe1ada</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_hrv_measuring</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga372e93534744b6e53b18de37df9001f9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const HrvLog *</type>
      <name>health_hrv_log</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga72d9d6bfe8bca402429ac3e0c09845ae</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_hrv_recent</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4d9e68b5550cc8cf8ca340322883a01b</anchor>
      <arglist>(int back, HrvBurst *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_hrv_live</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab389960f3a525c0eaf80a93a62171c5f</anchor>
      <arglist>(int *score, int *steps, int *held_sec)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_hrv_still_mg</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga07a3890b8ec14d604f9c33f3882885fb</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_hrv_walk_steps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3681a65febb8fb93ba84f3413ffac786</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_hrv_settle_gaps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa0582954b31101fd5c9649ac6a4c3b19</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadb98993f8a5d2ea3ac0b99effab8b393</anchor>
      <arglist>(HealthConfig cfg, const HealthSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3d23a155e70dad9fd2ac23f2ec39775c</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_set_shown</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa0d15ab952136aaeb59b50e949dd7bbf</anchor>
      <arglist>(uint8_t shown)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0e1f4e480b7ae883e73cc7270bbf7ffc</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_set_hrv</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga09f88fad247897a26da351bbd520e94b</anchor>
      <arglist>(HrvConfig hrv)</arglist>
    </member>
    <member kind="function">
      <type>const uint8_t *</type>
      <name>health_store_hr_history</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab42f7ec6f1b3c4b0403d76027e1a856e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const HrDay *</type>
      <name>health_store_hr_day</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa83227ebe779ce764a7ce57df3311f77</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const uint16_t *</type>
      <name>health_store_step_hourly</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga34ce959b4e7f9802230c7e1319b3bf28</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_step_hours</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga7f6eb32c1ad9a2a9ffa41d13dc507204</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_hr</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaebe919776f17167171641aeae6310796</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_steps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga38cd6bed400162ebab1a2284484c4445</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_calories</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabe7efc42c8679e55ecb7804fb17895ec</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_sleep_min</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaae218db51d5633570091919ba1e07ab4</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_active_min</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga1712c5d7441e81d5b804d19e112bdb3c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_distance_m</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga82d8e5fff446bf3a7e20228c8cb49df9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_hrv_ms</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga46bf291eab60978c19fcd948808a0196</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_store_hrv_measuring</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga847895390fe76e993bc34ea4f2202a59</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const HrvLog *</type>
      <name>health_store_hrv_log</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4ae6d44d0ab68b09306d57bae82eae77</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>health_store_hrv_shown</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gabd07da3d438a88744923b2abba570948</anchor>
      <arglist>(HrvCount count, char *after, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_store_hrv_recent</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4acc41f26f8a766529d223582a98cf01</anchor>
      <arglist>(int back, HrvBurst *out)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_store_hrv_live</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga651a1038499ef99c95416e64e71242d5</anchor>
      <arglist>(int *score, int *steps, int *held_sec)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_store_hrv_still_mg</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga27882c04c06b01103dabf8fdc8069a61</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_store_hrv_walk_steps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3e2d5278051f5cb8fc972614b3b6054f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint16_t</type>
      <name>health_store_hrv_settle_gaps</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2d8d7e527bf6f1348312fe2079772ce6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>health_store_redraw</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga91ad7f45647093a68eb19f67e6605c26</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_metric_available</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab3d46e137f1e65f3e36baf89f1557b87</anchor>
      <arglist>(HealthMetric metric, time_t start, time_t end)</arglist>
    </member>
    <member kind="function">
      <type>HealthMinuteData *</type>
      <name>health_scratch_take</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gac028dda967096a1c36f3deff186a846c</anchor>
      <arglist>(int records)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>health_walk_minute_log</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf18cc0c1c6259577a616c734457c2f40</anchor>
      <arglist>(const struct tm *local, int first_hour, int end_hour, time_t until, MinuteRecordFn each, void *context)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>location_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2027df7324b501eba2a93b048974f50c</anchor>
      <arglist>(LocationConfig cfg, const LocationSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>location_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga59425f07e9de612bbcaae2dd0bcf266f</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>location_store_lat</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaca52fe40f16b8699445cc2a3d3df0bf9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>location_store_lon</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga84432464d20d131431730d966053fc52</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>music_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad97ad3d36947dc02e52d750cbe25af50</anchor>
      <arglist>(MusicConfig cfg, const MusicSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>music_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3b54671a652a83acb2d78e058340bf38</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>music_store_title</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga08e7dbd7f6e711074c87b072b80a89fa</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>music_store_artist</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gae7f812e0a0d418107f257c99733aacb2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_store_playing</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad2b234359cbfa7449cab2a1b25de11e6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_store_has_track</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad7118955d71e3c934fd9d7f87114ae5f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const GBitmap *</type>
      <name>music_store_artwork</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga034835a1c256e58325d4ea40da4ce6fa</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>music_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4ece2fb25928441a71f85738d46847e2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>music_store_no_plugin</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaac7e61acc9529516c7d7b342cfc211aa</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>phone_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadd2ca01419697d7f37ae4fe64ac8efb7</anchor>
      <arglist>(PhoneConfig cfg, const PhoneSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>phone_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9782ad57861fed3323134ef011ea1826</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>phone_store_battery</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga939563949a26e3d5c4a9d3990e60d518</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>phone_store_no_plugin</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga21a92fab0b359a3cde171f06177da305</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gada43b1823f5880bdeef3e6dc0f5232e2</anchor>
      <arglist>(QuoteStore *store, const QuoteKind *kind, int poll_min, bool live, uint32_t persist_key, bool seeded, const StockStrip *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_take</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gafad8b8616124093c6825c181935789b0</anchor>
      <arglist>(QuoteStore *store, const uint8_t *buf, uint16_t len)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_turn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga649354d71f520e9ac47908f73e8ff598</anchor>
      <arglist>(QuoteStore *store)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>quote_store_on_link</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0dfaafdc7dae1c718244b83f8ad28dd3</anchor>
      <arglist>(QuoteStore *store)</arglist>
    </member>
    <member kind="function">
      <type>const StockSlot *</type>
      <name>quote_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa537c6081398195e79baa524de8d5c75</anchor>
      <arglist>(const QuoteStore *store, uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>quote_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gacaa1442832bf7b7fa8e0cb18074dd677</anchor>
      <arglist>(const QuoteStore *store)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga21215ff1d7d68406df0778640c7bcafc</anchor>
      <arglist>(ReadingsConfig cfg, const ReadingsSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_store_reconfigure</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga20eab6edb37f68bf0347ff773ad27f8d</anchor>
      <arglist>(ReadingsConfig cfg)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga34e220c929a032474c6e1ec7051400c2</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const ReadingSlot *</type>
      <name>readings_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa591c2c15cfcc4b3830973532fd80eac</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>readings_slot_note</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3b301afe75b5baadeebe28e78457e932</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>const GBitmap *</type>
      <name>readings_store_icon</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab4e3c59a1ea9ff8d189307b8f38be322</anchor>
      <arglist>(uint8_t index, bool *tint)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readings_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga55da60c3bb93d24df04d27dcd4f0578e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>stock_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaec0631f8c075d9a6c76e2f6f386f3970</anchor>
      <arglist>(StockConfig cfg, const StockSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>stock_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga286d1850c71a9b7e3e62be5b92ea916a</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const StockStrip *</type>
      <name>stock_store_strip</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4b56f050715401cfdd8a57bd1063cbe7</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const StockSlot *</type>
      <name>stock_store_slot</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga44242789115b6e0615358ddc114a24dc</anchor>
      <arglist>(uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>stock_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5074e747148193546c869652ea01584d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_cadence_register</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadc0f8176e42cbe69fd30b1a363ca4794</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_cadence_fire</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga10c78a131269bea0afd102549a41083c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_stop</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga01742f5fe91b9b4c089f9540e5c6a10f</anchor>
      <arglist>(StoreFetch *fetch)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_arm</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad33c4412c02b7068286958a4ff9d39c0</anchor>
      <arglist>(StoreFetch *fetch)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_turn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gae24dbc83a69a2c585fc08c07f2d27091</anchor>
      <arglist>(StoreFetch *fetch, time_t now)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_on_link</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga48da19573724dbed49fc5c04f7508bb0</anchor>
      <arglist>(StoreFetch *fetch, int age_s)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>store_fetch_start</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab0e39f35c438d27685e759973a271790</anchor>
      <arglist>(StoreFetch *fetch, int poll_min, bool live, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>store_restore</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga286178630dd827b7d2e677742541e280</anchor>
      <arglist>(uint32_t key, void *state, size_t size, uint8_t tag)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>store_save</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga814b2c13673684e3684ff4ed7beec6eb</anchor>
      <arglist>(uint32_t key, void *state, size_t size, uint8_t tag)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_save_changed</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga26072e6c901d3d7455c93261276e6922</anchor>
      <arglist>(uint32_t key, void *state, size_t size, size_t reading_size, uint8_t tag, uint32_t *saved_sum)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_restore_reading</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gacfb278bcfc9c6dbc28c5728a3b68e277</anchor>
      <arglist>(uint32_t key, void *state, size_t size, size_t reading_size, uint8_t tag, uint32_t *saved_sum)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static time_t</type>
      <name>store_poll_next</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaee79556bd3009dd1478b61913e5368d4</anchor>
      <arglist>(int poll_min, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>store_poll_due</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga997e6ccf70b96c79e2500b83af6e54dc</anchor>
      <arglist>(int poll_min, time_t *next, time_t now)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>store_poll_reconnect_due</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga8bf76bddf8844add6cd6e7c0684b8ee0</anchor>
      <arglist>(int age_s, int poll_min)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_poll_start</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9d6ab580b20298f18c6243bcff7dbfb1</anchor>
      <arglist>(StorePoll *poll, int poll_min, bool live, time_t now)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_poll_turn</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga576c21d8f643934d22918c3fb2cbeeef</anchor>
      <arglist>(StorePoll *poll, time_t now)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>store_poll_reconnect</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9bd6e2af60e688844a31c8f9fb4cdae2</anchor>
      <arglist>(const StorePoll *poll, int age_s)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>store_sum</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga51f7004ec5d8471cdf108a9ee46bb77b</anchor>
      <arglist>(const void *bytes, size_t size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga98c417e24d8488baa2bb33e39155a3e7</anchor>
      <arglist>(SystemConfig cfg, const SystemSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_deinit</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga8d12e20cd8e402fc7c7abbfcd7454f3c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa56e12f48eddf86b1533059128765d2e</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_add_link_listener</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab6bd1a154c1b6cf453699b736e932f2e</anchor>
      <arglist>(void(*listener)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>system_store_remove_link_listener</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga6cfcac8a6dce58586e863b6ab36eb7d3</anchor>
      <arglist>(void(*listener)(void))</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>system_store_battery</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0a7b3e80e633a5f021929a1f3751260f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>system_store_charging</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga93e1005fb36a193016d69e406ef58f16</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>system_store_bluetooth</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2ebbd6eb46dfd92742b55a346d164961</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>system_store_next_alarm</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga323c6c5d1989296b9618d94e94f92daa</anchor>
      <arglist>(time_t *out)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>time_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga000282fef3aa31a69a8038abb49fa576</anchor>
      <arglist>(TimeConfig cfg, const struct tm *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>time_store_reconfigure</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9c2eacc43d552852d63185bd4ca16379</anchor>
      <arglist>(TimeConfig cfg)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>time_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga03d7e9b1823247fa9d5a6ead85797571</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>const struct tm *</type>
      <name>time_store_tm</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadc9650a7506ac75294df48a7a8deadcd</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>time_t</type>
      <name>time_store_day_at</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga10697ddd7e865ba1ea9ec833e516ac10</anchor>
      <arglist>(const struct tm *day, int hour, int minute)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_store_init</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga49a92d34f22c2bb81f54084b02215709</anchor>
      <arglist>(WeatherConfig cfg, const WeatherSeed *seed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>weather_store_subscribe</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga40fd78d1cab03532c37b131b1c2a9111</anchor>
      <arglist>(void(*cb)(void))</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_temp</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2cd48126740a404ee6893890c5abf288</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>weather_store_cond</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga2b52199ca0e311c968b7f831305acd62</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>weather_store_cond_label</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gad57eba8aa9a6f59644fedafcac7a3bab</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_humidity</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaec0de378ffe3adbadab18b877c3e214c</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_wind_kmh</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga06fe793fd4c59b655856f6f1454e66a1</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>weather_store_wind_dir</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga21865e60abf090e923d95f74e4e5e3b2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_sunrise</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gadcce3fc2dbdf6a3ccd751a70ef171adf</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_sunset</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga613a6718a67c620b3c4623cbbfc3d84e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_feels_like</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga06cf30734c71d28b90e5b660ee75bc9d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_pressure</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gac167df267d9204941ae5ef9541074edc</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_dew_point</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga4780ec893b0d2cb94e17ab85c78e377d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_uv</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga839bf5c5187f067697de69f79f025b3f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_temp_max</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga9521fad2bb38f644e02c9c3ac8547d4b</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_temp_min</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga3ad694d30ad387bd9a9c1db451cc9c2d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_precip_chance</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga04d4ed2abc57cd51459c6913b2d77e1d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const WeatherHourly *</type>
      <name>weather_store_forecast_hourly</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaba5bc2a406811b7f6d4b6df181f620d7</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const WeatherDaily *</type>
      <name>weather_store_forecast_daily</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga0610dff5f72df6fa9f4312a73e6d96de</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>weather_store_age_s</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga7856768b2bde2cf55422b2c3b5ea3b4e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart</type>
      <name>health_part_hr_history</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gab3c6bccf52afd82d7b55d77836e6ae39</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart</type>
      <name>health_part_step_history</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga81bcfdc1cea1875ac0c3a5140dc8d80d</anchor>
      <arglist></arglist>
    </member>
    <member kind="variable">
      <type>const HealthPart</type>
      <name>health_part_hr_day</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga41c920e1c1687197b86fcae1bd17c5aa</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_WEATHER</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaf7f92da5799b3fc95c172f84287e6867</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_STOCK</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5b35a6941ad6bb200a944b38ae9fa676</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_CALENDAR</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga71057ac435b7b29a882b011053659d86</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_HEALTH</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga31737569cb65fc760932f244727a568d</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_LOCATION</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>gaa19bf75ee3cb87a3a31a97238f4dcf73</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_HRV</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga5dd549de392b92225c04280a50970e14</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>STORE_TAG_CRYPTO</name>
      <anchorfile>group__lib__stores.html</anchorfile>
      <anchor>ga8b7fa2a916cd41d64d59a8d8ed8f6a90</anchor>
      <arglist></arglist>
    </member>
  </compound>
  <compound kind="group">
    <name>lib_settings</name>
    <title>Settings</title>
    <filename>group__lib__settings.html</filename>
    <file path="src/c/pebble/system/settings/">plugin_source.h</file>
    <file path="src/c/pebble/system/settings/">setting_number.h</file>
    <file path="src/c/pebble/system/settings/">setting_values.h</file>
    <file path="src/c/pebble/system/settings/">settings.c</file>
    <file path="src/c/pebble/system/settings/">settings.h</file>
    <file path="src/c/pebble/system/settings/">settings_catalog.h</file>
    <file path="src/c/pebble/system/settings/">settings_chain.h</file>
    <class kind="struct">PluginSourceSettings</class>
    <class kind="struct">SettingField</class>
    <class kind="struct">SettingsSchema</class>
    <class kind="struct">SettingsInbound</class>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_KEEPS_WEATHER</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga7519f9e335dac1caa4af7e098ba595df</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_KEEPS_PANELS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gad0b3a96e42bf252d88539d92ab38a2cc</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_KEEPS_ANY</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga256177eefe8ca85558ab1950faeb5d0b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_WEATHER_LEN</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga990cbb3116efef955c98d6f789302b35</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_RESERVED_LEN</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga6ea710cb69b355d32c65d430ae8a105f</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_PANELS_LEN</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga315c6012dfe9698b144f02ce35afdfdd</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_VERSION</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga2443bbd036bbbdda30abfa06a473bdd0</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_FIRST_SIZE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaf0cade985b8b365b66441618bc5085a0</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_WEATHER_FIELD</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gadefc10b23da283a35b2957a7e6e6082c</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_PANELS_FIELD</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gafa1540d62535ef8adac11e12d1212602</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>PLUGIN_SOURCE_FIELDS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga172fb13323b731d043aefa0d66a751ce</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTING_NUMBER_NONE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga0100d33870811870c4f3caf40aaef2a0</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_PLUGIN_SOURCE_KEY</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga23404e19f790c5308f720b0237438e4f</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_PANELS_FIRST_KEY</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga88d1fd1a0e30e6f2a563434935f386bd</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_PANELS_KEY_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga60a3929e4db4ffc379eacc864a60c8fb</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_BLOB_SIZE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga9f418302396c6aa0b9d2bc9a2e75a9b0</anchor>
      <arglist>(blob)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_BLOB</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga3af4893cdd074306b3fcc30df1cb8a00</anchor>
      <arglist>(settings, first)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_FIRST_SIZE_</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8db432ced131d3416a56b8de4dd53bc2</anchor>
      <arglist>(first, settings)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gae38319f1a2067a1c9f6b2652bb41b226</anchor>
      <arglist>(key)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_COUNT_CHECKED</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga60da601435a75b4d496364449dd1060a</anchor>
      <arglist>(key, table_count)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_TEXT_FIELD</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga0271250d7b493166accb2f5412db7535</anchor>
      <arglist>(blob, member, bytes)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_DEFAULT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gacefbc55594446448ad80ff74406626a7</anchor>
      <arglist>(key)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_TEMPERATURE_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaeeceac8a6d66376b0fbb3b495e245a8c</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_DATE_FORMAT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga0c12e915c59b4b345fc99ff86bda1262</anchor>
      <arglist>(blob, member)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_THEME</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gad2d575c6e87c1859cd11cd814560f708</anchor>
      <arglist>(off, table_count)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_STEPS_MODE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga53d6cc56389abbc368788db97d0d747e</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_DISTANCE_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaba0654c3c38a9186e4ecc9732c481e4a</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_TIME_FORMAT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab20b6970a9c594d7d09fa91fb2f5d24b</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_BLUETOOTH_ICON</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga5f8c5ebca9a4cae4d21ee7a6b8280fb8</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_QUIET_TIME_ICON</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga85914fbaf222c55ef9c16f52c16fceb0</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_BLUETOOTH_VIBE_CONNECT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gae7d8e8aee5d1d672fbb7931627cf170c</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_BLUETOOTH_VIBE_DISCONNECT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8603b3236f69557a9e021326e5396ce7</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_HOURLY_VIBE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gadc1a8ba6bbe41444b7ba1906e5a7f536</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_BATTERY_DISPLAY</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga826e14901547c30cb46f62ebc9582a71</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_WIND_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga270513f4a67f8533c0b8d28e53cb6e52</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_STEPS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab28e3c958bb82c4a1fac39b5c7c13ab6</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_DISTANCE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga325c5ff4bd639a0931d0caf1b5dc1d15</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_CALORIES</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaa8625f6fe7ff97db37701fd56b072010</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_ACTIVE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8e8198e5e090c93cf87f2c2f56cfab14</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_SLEEP</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gadf946b6adece334f68415a4bc3c2d54b</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_HR</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gacad9a3f336ec70d1623d281b6965206b</anchor>
      <arglist>(off)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_VIBE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gac25588725ea8192c1501e7e8628eae80</anchor>
      <arglist>(blob, member)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>KNOWN_GOAL_VIBE_CUSTOM</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga3e95bc017b7c63614d9c7c2a353eae3d</anchor>
      <arglist>(blob, member)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>HRV_SETTINGS_FIELDS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga16ef4163bc644b86e7c1d1ac6eb740ab</anchor>
      <arglist>(owner, member)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>SETTINGS_CHAIN_EACH</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gac06564560a442b796c3ae56c1be2f4a9</anchor>
      <arglist>(schema, head, tail)</arglist>
    </member>
    <member kind="typedef">
      <type>struct SettingsSchema</type>
      <name>SettingsSchema</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga4c71229864f5dc765a8b70c2c971fb99</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>TimeFormat</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga25de3b313f6a766c08b5af9f3cac864d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_SYSTEM</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864da63335a13eb734c3302caeeb5b9d74485</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_12H</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864daed991c52c4fa5f4569d7213de1fa7763</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_24H</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864daf1d5570fd3277ed40a3b0378cf1a2f79</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_BEATS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864da7cda0e5d3eeee8e6f82b6ae89cf120d5</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_12H_NO_LEAD</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864da9522d658e373ea077be0a0edfaf58468</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>TIME_FORMAT_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga25de3b313f6a766c08b5af9f3cac864da4ffd6b05b8739bfa9443b3b08aaa447f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>StepsMode</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga6e6066815d52058ba7571050020ca960</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>STEPS_MODE_STEPS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga6e6066815d52058ba7571050020ca960aa29671c6c7e06670eb55a4a4f062e7fa</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>STEPS_MODE_MILES</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga6e6066815d52058ba7571050020ca960a062656b30d579c0240fb0328b9b95fbe</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>STEPS_MODE_KM</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga6e6066815d52058ba7571050020ca960a5bfc8f1e5575d9f15901d28ed9a82edf</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>STEPS_MODE_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga6e6066815d52058ba7571050020ca960ab5ce5ab146d3c8bd00eeb2c933937928</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>DistanceUnit</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga4c67a7b952f3804e2bd056cf95c4161a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DISTANCE_UNIT_KM</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga4c67a7b952f3804e2bd056cf95c4161aa9f93d9e27b923402d6c730122896530f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DISTANCE_UNIT_MILES</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga4c67a7b952f3804e2bd056cf95c4161aae026af054f0e10b7ae1896cf47ab26f3</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DISTANCE_UNIT_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga4c67a7b952f3804e2bd056cf95c4161aaca24a90c5e04e8f18619665261912ae9</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>VibeChoice</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga7b8aec224cacf74446d899e5eaab0819</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VIBE_NONE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga7b8aec224cacf74446d899e5eaab0819acea2b08ae811c660ece561bd9ee6075a</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VIBE_SHORT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga7b8aec224cacf74446d899e5eaab0819a81c74b9772cdf17b4c1ba152a188f052</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VIBE_LONG</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga7b8aec224cacf74446d899e5eaab0819acebdbaa12797350abb41b9484f67de79</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VIBE_DOUBLE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga7b8aec224cacf74446d899e5eaab0819ad39a0395f1a3f01c96f7ea467c9bbc26</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VIBE_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga7b8aec224cacf74446d899e5eaab0819a1415e32b1347a563573ba9ce377f4856</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>BatteryDisplay</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaaec2354b2ba9c2f927d81fc5daf6d24d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>BATTERY_DISPLAY_BOTH</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ggaaec2354b2ba9c2f927d81fc5daf6d24da5e582ca0827de8a4e8fde4b51531e8c2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>BATTERY_DISPLAY_ICON</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ggaaec2354b2ba9c2f927d81fc5daf6d24da932a7cf8db1d4e388d04275565b50357</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>BATTERY_DISPLAY_PERCENT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ggaaec2354b2ba9c2f927d81fc5daf6d24dadb70a1bb92d4ea05d4d1ddf4b3f230d7</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>BATTERY_DISPLAY_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ggaaec2354b2ba9c2f927d81fc5daf6d24daa60c922484f7d2a88e9c7d42a8af9fb0</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>SettingId</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga5b6861430c47031f602e2af972953f53</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_TEMPERATURE_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a1019e4e2d28c1701a2d2f31b733bb188</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_DATE_FORMAT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53af80c4cb917a7de898f4024852a77cf75</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_THEME</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a71f897633057f6efea0f87bd0ffaa5a2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_STEPS_MODE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53af493313f74aa611a4726b8beebe09ea4</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_DISTANCE_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53acb4709fec470f37af97855bcffbf6e19</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_TIME_FORMAT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53aa11a12d9cbe1d2e83e9ebdbb799582cf</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_BLUETOOTH_ICON</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53ac6fc547727f28528f43d6e9dafa34315</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_QUIET_TIME_ICON</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a72f06dd4e0dfaf0b724a5b3188e2c5bd</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_BLUETOOTH_VIBE_CONNECT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a4134cdbe739d3b5cfbaf90fa65312548</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_BLUETOOTH_VIBE_DISCONNECT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53aa7a8c945d5c0cc9cf86a295aa468dfc0</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_HOURLY_VIBE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a1cc0cdb25c54b97706636d1b0019e895</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_BATTERY_DISPLAY</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a55fd50c70be3d5855ed7ae3f9a158276</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_WIND_UNIT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a68913fe599618ea235f9a9caef1a4e5e</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_STEPS</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53aad0f9ee37bfa1bb617f974f672fb39c8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_DISTANCE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a05f1b08ac5cdc868adfdea576608590f</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_CALORIES</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a96f57cd6be2d4e363500bd285942252c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_ACTIVE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53ab508c79dca983bdb799f62f30d2d7cb1</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_SLEEP</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a0df7f456d2b7288352351e3d6a81ec2c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_HR</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53aede10bd18247edce24e871748cd46bec</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_VIBE</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53acee3c8403241418124334a7ad4cf54ee</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_GOAL_VIBE_CUSTOM</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53aca084c1e5164b5581188f2c2d4c55c81</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_COUNT</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga5b6861430c47031f602e2af972953f53a426d509db457c0ed090c5cbe59517a33</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>SettingType</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8dfa1a122b59a38c38cc2824be723338</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_BOOL</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga8dfa1a122b59a38c38cc2824be723338ae6502b94eb9c2d9511fef893f08cf3be</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_ENUM_U8</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga8dfa1a122b59a38c38cc2824be723338a75134673575de8e48aec0067e543b066</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_CSTRING</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga8dfa1a122b59a38c38cc2824be723338af6eeeb0762facb761e45e86fea90b345</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>SETTING_COLOR</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gga8dfa1a122b59a38c38cc2824be723338a9a64de1bc8a9ea6b2eb8ad77c291fdf3</anchor>
      <arglist></arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>setting_number_byte</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga41be4842608abba1703a67d1e933cd7c</anchor>
      <arglist>(const SettingField *field, int32_t number, uint8_t held)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_init</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gabf78fb93dcb30f9c8f17cc2eaa9a934e</anchor>
      <arglist>(const SettingsSchema *schema)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>settings_plugin_panels</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gac589f9e6b121355751ac8720e51cf34f</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>settings_was_fresh</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga40b5dc5d02dfa2e8a630782dc5be7263</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_save</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab9d20e3758e874e18f045827a5cd29b3</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_mark_restored</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga311ba161873a4026937acc17c57525cc</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>settings_u8</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga3751b197b3c6a12637ebdf7ebc0ea997</anchor>
      <arglist>(SettingId id)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>settings_str</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab048a393e0f36aa1df969db0a34db046</anchor>
      <arglist>(SettingId id)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>settings_set_u8</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gaca6beaa8ac8e3de5499b406ebab187af</anchor>
      <arglist>(SettingId id, uint8_t value)</arglist>
    </member>
    <member kind="function">
      <type>uint8_t</type>
      <name>settings_enum_count</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga7f6e82a36168e1d570748a8c18d0a30b</anchor>
      <arglist>(SettingId id)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>settings_serialized_size_max</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga281a4f818f93bf883410d0222e21713b</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>settings_serialize</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga8a25e0c1aea6e4cb033cefa62a590458</anchor>
      <arglist>(DictionaryIterator *iter)</arglist>
    </member>
    <member kind="function">
      <type>SettingsInbound</type>
      <name>settings_apply_inbox</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga226c66180fb376a5888b279eca034417</anchor>
      <arglist>(DictionaryIterator *iter)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static const SettingsSchema *</type>
      <name>settings_chain_first</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gab3b5e81aea94a408da290199d66c0800</anchor>
      <arglist>(const SettingsSchema *head, const SettingsSchema *tail)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static const SettingsSchema *</type>
      <name>settings_chain_next</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>gac722dd54f21bc2a4d1a44dd7b95f7571</anchor>
      <arglist>(const SettingsSchema *schema, const SettingsSchema *tail)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>settings_chain_has_field</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga501156d20707f95fbf16d066f4120fd4</anchor>
      <arglist>(const SettingsSchema *head, const uint32_t *message_key)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>settings_chain_has_key</name>
      <anchorfile>group__lib__settings.html</anchorfile>
      <anchor>ga9b68a17d307380fb0db49597095cb9fa</anchor>
      <arglist>(const SettingsSchema *head, uint32_t key)</arglist>
    </member>
  </compound>
  <compound kind="group">
    <name>lib_system</name>
    <title>System Bits</title>
    <filename>group__lib__system.html</filename>
    <file path="src/c/pebble/system/">log.h</file>
    <file path="src/c/pebble/system/role/">role_switch.c</file>
    <file path="src/c/pebble/system/role/">role_switch.h</file>
    <file path="src/c/pebble/system/units/">units.c</file>
    <file path="src/c/pebble/system/units/">units.h</file>
    <file path="src/c/pebble/system/vibe/">vibe.c</file>
    <file path="src/c/pebble/system/vibe/">vibe.h</file>
    <file path="src/c/pebble/system/wake/">wake.c</file>
    <file path="src/c/pebble/system/wake/">wake.h</file>
    <class kind="struct">RoleSchedule</class>
    <class kind="struct">WakeConfig</class>
    <member kind="define">
      <type>#define</type>
      <name>ROLE_SCHEDULE_STEPS</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gacb76d5ec5ed8b0fe47a828de78b558a4</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>ROLE_SCHEDULE_STEP_MIN</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gae96841b9a8df1b207edd1ff57ec7aff7</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>ROLE_SCHEDULE_FIELDS</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga4781694c7666abac715b1b8d74150838</anchor>
      <arglist>(owner, member, mode_key, start_key, end_key)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WAKE_SAMPLES</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gab1e5f92e47f4d132f0092f5dc3d5e93b</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WAKE_LOW_BATTERY</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga20a4fd350020ce860dc59ce4face0185</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WAKE_PAUSE_MS</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga923a7b0b09b47b156fe80bb78ecbb7bb</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>WAKE_CHECK_MS</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga4177c69d7fd4c0f03dbe05733cbf574c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>VibePulse</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gabbe12c91a0e3541c91618e6765204e19</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VibePulseShort</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ggabbe12c91a0e3541c91618e6765204e19ae9aaea4d3226665ad0772d40537a1319</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VibePulseLong</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ggabbe12c91a0e3541c91618e6765204e19a362ca2d17606221941dfa679ddb9ecbe</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>VibePulseDouble</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ggabbe12c91a0e3541c91618e6765204e19ae2653abdfc98405084bd8d0da715af1c</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>WakeTrigger</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga8b599f45c9905b49b9e2cdb189c006b3</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WAKE_NONE</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gga8b599f45c9905b49b9e2cdb189c006b3a462e74ffe5d8d824613933c6b343eb85</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WAKE_FLICK</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gga8b599f45c9905b49b9e2cdb189c006b3a46fee6acc638d3bc1faa6ef0068c6e34</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>WAKE_RAISE</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gga8b599f45c9905b49b9e2cdb189c006b3a39e4b8ca322870bb342174a1505298aa</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>role_switch_sync</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga5edb45726fda3276560eafcfbbd5fdf3</anchor>
      <arglist>(const RoleSchedule *schedule, bool night_set, bool quiet_set)</arglist>
    </member>
    <member kind="function">
      <type>Role</type>
      <name>role_switch_role</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gad467aeff69d3041b59586643e8c0f317</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>role_switch_quiet_moved</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga4a9de82ac5eb60a71308e22ee629787d</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>units_swatch_beats</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga6abe1f5f8efd60ddf21617822f0f6fd6</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>units_ms_until_next_beat</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga85d3000cf6b4ab6360ff3df4e97add8e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>units_format_distance</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga94c81ab17362b08d64e0b2497730bbd5</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>units_format_distance_value</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga4132ffc49e378387d53b1a1171fd2b05</anchor>
      <arglist>(char *buffer, size_t size, int meters, bool miles)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>units_distance_unit</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga6c4edc61ad14869972212cf59a4f7d47</anchor>
      <arglist>(bool miles)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_pulse</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga06fdc71bb88f3abae23d9c6ac8ef7c8e</anchor>
      <arglist>(VibePulse pulse)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_custom</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga005b71470c6beaa166cd9cc7c5cf10b1</anchor>
      <arglist>(const uint32_t *durations, uint32_t num_segments)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_choice</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga68e3aacc6c4efcb6b2827627e09da299</anchor>
      <arglist>(uint8_t choice)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_bt_transition</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga9b510de5a24f5136dfb470f5aa6aafd5</anchor>
      <arglist>(bool connected)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_hourly</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga984f91ed1f50b63098f92155a219cc56</anchor>
      <arglist>(const struct tm *tick, uint8_t choice)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>vibe_goal</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga7d39417dac99e4859ff926a73df9e8bd</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wake_start</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga02aca13dea1ccae6521bee2cd676bdf4</anchor>
      <arglist>(const WakeConfig *config)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wake_stop</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga778a748da733d11605087739ebfcc7d2</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>wake_focus</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>gaa128f95376bae556739ffea005246118</anchor>
      <arglist>(bool in_view)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>wake_resting</name>
      <anchorfile>group__lib__system.html</anchorfile>
      <anchor>ga7a8dcab20fc651efa62ffea81784017a</anchor>
      <arglist>(bool rest_on_low_battery)</arglist>
    </member>
  </compound>
  <compound kind="group">
    <name>lib_ui</name>
    <title>UI</title>
    <filename>group__lib__ui.html</filename>
    <file path="src/c/pebble/ui/engine/">engine.c</file>
    <file path="src/c/pebble/ui/engine/">engine.h</file>
    <file path="src/c/pebble/ui/">fonts.c</file>
    <file path="src/c/pebble/ui/">fonts.h</file>
    <file path="src/c/pebble/ui/">icon_cache.c</file>
    <file path="src/c/pebble/ui/">icon_cache.h</file>
    <file path="src/c/pebble/ui/">readings_fields.c</file>
    <file path="src/c/pebble/ui/">readings_fields.h</file>
    <file path="src/c/pebble/ui/">readouts.c</file>
    <file path="src/c/pebble/ui/">readouts.h</file>
    <file path="src/c/pebble/ui/">ring_words.c</file>
    <file path="src/c/pebble/ui/">ring_words.h</file>
    <file path="src/c/pebble/ui/">screen_copy.c</file>
    <file path="src/c/pebble/ui/">screen_copy.h</file>
    <file path="src/c/pebble/ui/weather/">icons.c</file>
    <file path="src/c/pebble/ui/weather/">icons.h</file>
    <file path="src/c/pebble/ui/weather/">icons_table.g.h</file>
    <file path="src/c/pebble/ui/">wire_gbitmap.c</file>
    <file path="src/c/pebble/ui/">wire_gbitmap.h</file>
    <file path="src/c/pebble/ui/">zone.h</file>
    <class kind="struct">EngineSlot</class>
    <class kind="struct">IconMargins</class>
    <class kind="struct">ReadingsField</class>
    <class kind="struct">RingPlace</class>
    <class kind="struct">RingWord</class>
    <class kind="struct">ScreenCopy</class>
    <class kind="struct">Zone</class>
    <member kind="define">
      <type>#define</type>
      <name>ENGINE_SLOTS_MAX</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga60efc891e07d5be12f10e4c1dc7f43d9</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>FONT_SLOTS_MAX</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga4ca1872518ba74eea31ab554588e7398</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>ICON_IN_PACK</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga0d203af7c19ae9fa9a8a3722f2605988</anchor>
      <arglist>(pack, index)</arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>READINGS_FIELD_VALUE_LEN</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga469d3ffa29b39039f9ee3acbbded63d0</anchor>
      <arglist></arglist>
    </member>
    <member kind="define">
      <type>#define</type>
      <name>RING_TEXT_MAX</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab1a6fa63c9492510dafed51bbf4a118a</anchor>
      <arglist></arglist>
    </member>
    <member kind="typedef">
      <type>uint8_t(*)</type>
      <name>EngineBuild</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gafb4e0c889ad43fc740ce8968464eead4</anchor>
      <arglist>(EngineSlot *out, uint8_t max, GRect bounds)</arglist>
    </member>
    <member kind="typedef">
      <type>uint8_t</type>
      <name>FontId</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8cad323339ccb30f88dae519c4e198f5</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_init</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga80e9c91268f57dc6bd9233afc9d7a19f</anchor>
      <arglist>(Window *window, EngineBuild build)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_set_background</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga73250a5bb3124a736c95087b02e40bb9</anchor>
      <arglist>(GColor background)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_deinit</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga371c44d7e8c48ce708a69bfd413a2a0e</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_rebuild</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga878b25483298cd1601b2191e7eb9da87</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_mark_dirty</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaec392c631ca5f1420f4ad730f2c0c8c5</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>engine_mark_dirty_tags</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8cfbff710717e1257d8545775d7171b0</anchor>
      <arglist>(uint32_t changed)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fonts_register</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad49c536818ff15a0e7535e258fbdd59b</anchor>
      <arglist>(FontId id, GFont handle)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>fonts_load</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5dd98d76023121d74003ec12118e65b2</anchor>
      <arglist>(FontId id, uint32_t resource_id)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>fonts_swap</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8ad877e9d1ef455a6f28358671f32602</anchor>
      <arglist>(FontId id, uint32_t resource_id)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fonts_register_system</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac0a1fd4baa979be69b65a646fd457ad8</anchor>
      <arglist>(FontId id, GFont handle)</arglist>
    </member>
    <member kind="function">
      <type>GFont</type>
      <name>fonts_get</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga7a313b71a1524d1183f9163522710472</anchor>
      <arglist>(FontId id)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>fonts_unload_all</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab7fb11d15d23d2ef37c4baa9db129ee1</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>GBitmap *</type>
      <name>icon_get</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga7968af6a0c5eadec10e501121ec97760</anchor>
      <arglist>(uint32_t res)</arglist>
    </member>
    <member kind="function">
      <type>GSize</type>
      <name>icon_size</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaa15abf7931b6be2b608974a6c263c56e</anchor>
      <arglist>(uint32_t res)</arglist>
    </member>
    <member kind="function">
      <type>IconMargins</type>
      <name>icon_margins</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga2040f8e16081e8b48289641c6914c73f</anchor>
      <arglist>(uint32_t res)</arglist>
    </member>
    <member kind="function">
      <type>IconMargins</type>
      <name>icon_margins_of</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gabad4c43378e5bd3628da4131b2343ad5</anchor>
      <arglist>(GBitmap *bmp)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>icon_tint</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gafa86e8ce9e0e424a0bb3b08e7dd3c04e</anchor>
      <arglist>(GBitmap *bmp, GColor color)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>icon_align_trim</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab859f1d276edd74cad316c2b811d79cc</anchor>
      <arglist>(GAlign align, IconMargins margins, int *trim_dx, int *trim_dy)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>icons_cleanup</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga3b5138fb45e8c6ce2ed2648318eefdab</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>readings_panel_fields</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad348e832fa78f2ba9ef10d19f4b22459</anchor>
      <arglist>(uint8_t number, int room, ReadingsPanelPlace *place, ReadingsField fields[READINGS_PANEL_FIELDS_MAX])</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_time</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5f1ce126b5f8ddfb48e78d1077355883</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_meridiem</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad7314f0630f01d77249d12b3f5018d20</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_date</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga27e66e5fb5efa50e5cd3a641ca95f3e1</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>readout_date_shows_beats</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac815591cccd1783227eb1a656212c8c5</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>ClockStyle</type>
      <name>readout_clock_style</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab5f1a09dd549eed8ea0973e29360a7f3</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function">
      <type>const char *</type>
      <name>readout_reading</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga28c3a3d0f49949d2d6a526bcbfba46ad</anchor>
      <arglist>(char *out, size_t n, uint8_t index)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_hr</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab74d674a3402d0c3ccb145f54ee4d5dc</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_steps</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga46b62b70722c1a8885049b5dd237aa7e</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_distance</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac85173b717439f199cd168b34b75030b</anchor>
      <arglist>(char *out, size_t n, bool miles, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_sleep</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gad4cf372a89937741e74503399ab1d2a9</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_calories</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga05148353327d814a1c91216aa0634b77</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_active</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga3a660e52fc322ccc1673bbd6e82a4f2f</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_temp</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaee4e7d275341c91bdbae7a5adc7ddc09</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_cond</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5d4d51464278e6e297e35ecf92b88666</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_high_low</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga11c91bdd0ef127157b1a03f22b7274ae</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_feels_like</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaf069c5a8279eedc1e6258821bb344b5b</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_dew_point</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga6cc2413c945aa9c7503b876cede46d25</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_humidity</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga8240c49e2c8e6e3c83ebb0ce68befe4e</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_wind</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga6be4b7fa11b83872608d92f55cd237cd</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_uv</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga4397d50fbb7b715608cc28ed0e6b49b4</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_rain_chance</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga409c704dc0f36578f76a055c9768cc4b</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_pressure</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga61d0ccc61220a1c2aa1cc6d44e1003fd</anchor>
      <arglist>(char *out, size_t n, bool tight)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_sunrise</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga48447f59803bd1223172a8339321699f</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_weather_sunset</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaf8e69b5ff0b60731c84b4ff2315bdd1e</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_lat</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaa2fe71cbe1755aae8977cad2d17e71ed</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_lon</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gacea2f8a4dcf1bff5344807e02a4842aa</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_phone_battery</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga89ae84ee592aa9854c2e5047545b145d</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_next_alarm</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga569fcb04e36b7d26e990a44974d07fbb</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_week</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga477b209dba08578e85c766f396e5c384</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>readout_day_of_year</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gac91baeecb695b15b277eab3e704e1fd4</anchor>
      <arglist>(char *out, size_t n)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_word_draw</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gab3220222259368d7f50c0c4aafbbdfce</anchor>
      <arglist>(GContext *ctx, RingWord *word, uint32_t letters, const char *text, RingPlace place, GColor ink)</arglist>
    </member>
    <member kind="function">
      <type>int</type>
      <name>ring_word_length</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga5ff455e9b028cc81f348a4d593b2987d</anchor>
      <arglist>(const RingWord *word, uint32_t letters, const char *text, int size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>ring_word_free</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gae970c861134a01150829d46536a9ab32</anchor>
      <arglist>(RingWord *word)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>screen_copy_keep</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga1dabb5758c1d821459894b12e7218d5b</anchor>
      <arglist>(ScreenCopy *copy, GContext *ctx)</arglist>
    </member>
    <member kind="function">
      <type>bool</type>
      <name>screen_copy_restore</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga2d2a852c5434428626fc259cfdcd7586</anchor>
      <arglist>(const ScreenCopy *copy, GContext *ctx)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>screen_copy_drop</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>gaa8e27108fb179c2d812c48566504a6a7</anchor>
      <arglist>(ScreenCopy *copy)</arglist>
    </member>
    <member kind="function">
      <type>uint32_t</type>
      <name>wx_resource_for</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga9a50b66845b71a795a1739d45b510875</anchor>
      <arglist>(const char *condition)</arglist>
    </member>
    <member kind="function">
      <type>GBitmap *</type>
      <name>wire_gbitmap_create</name>
      <anchorfile>group__lib__ui.html</anchorfile>
      <anchor>ga827cc717754ad0e16f848348f5ac9c06</anchor>
      <arglist>(const WireBitmap *bitmap)</arglist>
    </member>
  </compound>
  <compound kind="group">
    <name>lib_plugins</name>
    <title>Plugins</title>
    <filename>group__lib__plugins.html</filename>
    <subgroup>lib_dev</subgroup>
  </compound>
  <compound kind="group">
    <name>lib_dev</name>
    <title>Dev Harness</title>
    <filename>group__lib__dev.html</filename>
    <file path="src/plugins/dev/c/dev/">dev_config.c</file>
    <file path="src/plugins/dev/c/dev/">dev_config.h</file>
    <file path="src/plugins/dev/c/dev/">dev_hooks.h</file>
    <file path="src/plugins/dev/c/dev/">dev_walk.c</file>
    <file path="src/plugins/dev/c/dev/">dev_walk.h</file>
    <class kind="struct">DevSetting</class>
    <class kind="struct">DevStep</class>
    <class kind="struct">DevReadings</class>
    <class kind="struct">DevDate</class>
    <class kind="struct">DevRun</class>
    <class kind="struct">DevPanel</class>
    <class kind="struct">DevVariant</class>
    <class kind="struct">DevHourReading</class>
    <class kind="struct">DevHrvReading</class>
    <class kind="struct">DevEvent</class>
    <class kind="struct">DevHealth</class>
    <class kind="struct">DevReadingStrip</class>
    <class kind="struct">DevSystem</class>
    <class kind="struct">[struct].s_fixed</class>
    <member kind="define">
      <type>#define</type>
      <name>DEV_NONE</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga3288368bafa527ef05f6705a3a6808d8</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>DevValueType</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga679ad3447bb9eba149cf367cd9c0eff1</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_VALUE_NUMBER</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gga679ad3447bb9eba149cf367cd9c0eff1ae7e38b85e1b38d1f4d4099ae55c0af04</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_VALUE_TEXT</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gga679ad3447bb9eba149cf367cd9c0eff1a63afa11ba69e4378510e7fd2b04381a4</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>DevStore</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga72f9ed7498486290682f9f71e83a35c2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_STORE_COUNT</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gga72f9ed7498486290682f9f71e83a35c2a48645b2e6a5c3efc51e5ae3956b240c2</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumeration">
      <type></type>
      <name>DevWalkMode</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gabd7169bdf3c69ae6ffe751b975f1fadd</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_WALK_NONE</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ggabd7169bdf3c69ae6ffe751b975f1faddae5c1f92f3e0ce1d4f302715625f3d2ca</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_WALK_THEMES</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ggabd7169bdf3c69ae6ffe751b975f1faddac0d36779d185db570fe780315e64261d</anchor>
      <arglist></arglist>
    </member>
    <member kind="enumvalue">
      <name>DEV_WALK_CONFIG</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ggabd7169bdf3c69ae6ffe751b975f1fadda9c175b36d1c3314bf674499dc4fe7176</anchor>
      <arglist></arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_show_panel</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gad48bb03bf89822c657c3afd02edebe70</anchor>
      <arglist>(int panel, int size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_show_variant</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga8db570cf37220083d4182303700265c3</anchor>
      <arglist>(int variant, int panel, int size)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_show_layout</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga4e8d69cd43d2406d1ebbc9d2ae56bc58</anchor>
      <arglist>(const char *layout)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_config_apply_settings</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gaf30f694e40ab6afd85e1968d4760430a</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>dev_config_pick</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga0e8ac61910770193b47dd05ef3fc5957</anchor>
      <arglist>(DevStore store)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint8_t</type>
      <name>dev_config_date_pick</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gad13522365b30059bb224c0179b7687fe</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_config_pin</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga44e8f0128ee27bae8fedcbc7d767e60e</anchor>
      <arglist>(struct tm *when)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>dev_config_seed</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gaca1272da503307b016c82d6507b5097d</anchor>
      <arglist>(DevStore store)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static uint16_t</type>
      <name>dev_config_walk_count</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga4f6abc3104307260df803e409c3832d5</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_config_walk_show</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga2dcf173ee99499b6a71740b0ac62bfcf</anchor>
      <arglist>(uint16_t step)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static bool</type>
      <name>dev_seed_stores</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gadf53283b086362bedf9d7b445e457ea4</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_start</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga51d93254270b5de85c1a52d484bc4f74</anchor>
      <arglist>(void(*apply_theme)(void))</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_stop</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gabefedd1cbff9a29f82f78f8bf92352f9</anchor>
      <arglist>(void)</arglist>
    </member>
    <member kind="function" static="yes">
      <type>static void</type>
      <name>dev_force_time</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga0fc1db4f8d84b98e40c608c63b2395af</anchor>
      <arglist>(struct tm *when)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_walk_seed_stores</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>gad7d36031f9102cac1d91f9d66079d9ed</anchor>
      <arglist>(int hour, int min)</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_walk_init</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga881065800617954a0fd094063774f0d9</anchor>
      <arglist>(DevWalkMode mode, void(*apply_theme)(void))</arglist>
    </member>
    <member kind="function">
      <type>void</type>
      <name>dev_walk_deinit</name>
      <anchorfile>group__lib__dev.html</anchorfile>
      <anchor>ga1ff4ca8046b48b20d4d60258901384c1</anchor>
      <arglist>(void)</arglist>
    </member>
  </compound>
  <compound kind="page">
    <name>index</name>
    <title>Device API</title>
    <filename>index.html</filename>
  </compound>
</tagfile>
