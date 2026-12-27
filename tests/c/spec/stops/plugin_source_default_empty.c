// stops: the default weather source has to be 1 to 11 characters
// an empty default would let an empty save through as a value, so a page sending a blank source would wipe the choice
#define PLUGIN_WEATHER 1
#define HAS_MESSAGE_KEY_WEATHER_PROVIDER 1
#define PLUGIN_SOURCE_WEATHER_DEFAULT ""
#include "system/settings/plugin_source.h"
