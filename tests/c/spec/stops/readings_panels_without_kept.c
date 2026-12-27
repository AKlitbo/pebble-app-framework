// stops: Plugin panels need READINGS_STRIP, READINGS_REQUEST, READINGS_PANELS, and READINGS_PANELS_KEPT in messageKeys
// the watch would draw the panels but keep nothing to hand back after the Pebble app is reinstalled
#define HAS_MESSAGE_KEY_READINGS_STRIP 1
#define HAS_MESSAGE_KEY_READINGS_REQUEST 1
#define HAS_MESSAGE_KEY_READINGS_PANELS 1
#include "io/appmessage/appmessage_features.h"
