/**
 * @file role_switch.h
 * @brief Keeps track of which of the day, night, and Quiet Time looks is on show, and says when it moves.
 *
 * A face that swaps its look after dark or during Quiet Time saves when night comes as a RoleSchedule
 * in its own settings, and calls role_switch_sync whenever the answer might have changed. This reads
 * the clock from the time store, the sun's times from the weather store, and Quiet Time from the SDK,
 * and works out the role with role_now in core/role/role.h.
 *
 * What a look holds, and how the face draws the look on show, stay with the face. So does the rebuild
 * when the role moves.
 *
 * @ingroup lib_system
 */
#pragma once
#include <pebble.h>

#include <stddef.h>

#include "clock/nightsched.h"
#include "role/role.h"
#include "system/settings/settings.h"
#include "system/settings/settings_catalog.h"

/**
 * @addtogroup lib_system
 * @{
 */

/// The steps the start and end times come in, half hours from midnight, so 42 is 21:00
#define ROLE_SCHEDULE_STEPS 48

/// Minutes in one of those steps
#define ROLE_SCHEDULE_STEP_MIN 30

/**
 * @brief When night comes, as a face saves it. Three bytes in this order, so it sits in a face's
 * settings struct in place of three bytes laid out the same way without the blob changing size.
 */
typedef struct
{
    uint8_t mode;   ///< a NightSchedMode: off, at sunset and sunrise, or at the set times
    uint8_t start;  ///< when night starts at the set times, a step from 0 to 47
    uint8_t end;    ///< when it ends, the same way
} RoleSchedule;

_Static_assert(sizeof(RoleSchedule) == 3, "a RoleSchedule is three bytes, so a face's blob keeps its size");

/**
 * @brief The three settings fields for a RoleSchedule in a face's own struct, for inside its field
 * table's braces. They are face-only, so they have no typed read.
 *
 * Each field takes its default from the settings page, through SETTINGS_DEFAULT, so a fresh watch starts
 * on the schedule the page opens with. The counts come from the page too, and the build stops unless the
 * mode offers the three NightSchedMode values and each time the 48 steps. The loader puts anything else
 * back on the default, so a damaged save reads back as a real schedule.
 *
 * @param owner The face's settings struct.
 * @param member The RoleSchedule member in it.
 * @param mode_key The mode's message key, without MESSAGE_KEY_ in front.
 * @param start_key The start's message key, the same way.
 * @param end_key The end's message key, the same way.
 */
#define ROLE_SCHEDULE_FIELDS(owner, member, mode_key, start_key, end_key) \
    { .id = SETTING_COUNT, .message_key = &MESSAGE_KEY_##mode_key, .type = SETTING_ENUM_U8, \
      .offset = offsetof(owner, member.mode), .enum_count = SETTINGS_COUNT_CHECKED(mode_key, NIGHT_SCHED_COUNT), \
      .default_num = SETTINGS_DEFAULT(mode_key) }, \
    { .id = SETTING_COUNT, .message_key = &MESSAGE_KEY_##start_key, .type = SETTING_ENUM_U8, \
      .offset = offsetof(owner, member.start), .enum_count = SETTINGS_COUNT_CHECKED(start_key, ROLE_SCHEDULE_STEPS), \
      .default_num = SETTINGS_DEFAULT(start_key) }, \
    { .id = SETTING_COUNT, .message_key = &MESSAGE_KEY_##end_key, .type = SETTING_ENUM_U8, \
      .offset = offsetof(owner, member.end), .enum_count = SETTINGS_COUNT_CHECKED(end_key, ROLE_SCHEDULE_STEPS), \
      .default_num = SETTINGS_DEFAULT(end_key) }

/**
 * @brief Works out the role that should be on show and puts it there.
 *
 * Call it before the first paint, so a face launched at midnight comes up on its night look, after
 * every settings save, on the minute tick, and when a weather reading lands, since a sunset that
 * arrives in the evening can mean night has already begun. The SDK says nothing when Quiet Time
 * flips, so the minute tick is where the switch sees it, and role_switch_quiet_moved says when it did.
 *
 * It reads the clock from the time store, so call it after time_store_init. Before that the store
 * reads 00:00, and a face launched at noon would come up on its night look. Without a sun reading,
 * the mode that follows the sun uses the set times.
 *
 * The role starts on day, so the call at launch says the role moved whenever night or Quiet Time is
 * already on. Nothing is on screen yet then, so the face lets its first build read
 * role_switch_role() and leaves the answer unused.
 *
 * @param schedule When night comes.
 * @param night_set True when the face has a night look to show.
 * @param quiet_set True when the face has a Quiet Time look to show.
 * @return True when the role on show moved, so the face knows to rebuild rather than just repaint.
 */
bool role_switch_sync(const RoleSchedule *schedule, bool night_set, bool quiet_set);

/**
 * @brief The role on show, as the last role_switch_sync left it. It starts on the day role.
 *
 * @return The role.
 */
Role role_switch_role(void);

/**
 * @brief Whether Quiet Time started or ended at a role_switch_sync since this last answered.
 *
 * A face with no Quiet Time look keeps its role when Quiet Time starts, so role_switch_sync says nothing
 * moved. A readout that shows Quiet Time still needs a repaint then, and this says when. The answer is
 * held until it is read, so a face can read it on the minute tick alone and still catch a flip a save
 * or a weather sync saw first. It starts on off, like the role, so the first sync counts Quiet Time
 * already on as a move.
 *
 * @return True when Quiet Time flipped since the last call, which clears it.
 */
bool role_switch_quiet_moved(void);

/** @} */
