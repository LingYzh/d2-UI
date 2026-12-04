import "./styles/tokens.css";
import "./styles/base.css";

import DestinyShell from "./components/DestinyShell.vue";
import DestinyTopNav from "./components/DestinyTopNav.vue";
import DestinyNameplate from "./components/DestinyNameplate.vue";
import DestinyCursor from "./components/DestinyCursor.vue";
import DestinyArrival from "./components/DestinyArrival.vue";
import DestinyButton from "./components/DestinyButton.vue";
import DestinyCard from "./components/DestinyCard.vue";
import DestinyStatBar from "./components/DestinyStatBar.vue";
import DestinySlotTile from "./components/DestinySlotTile.vue";
import DestinyFlyoutPanel from "./components/DestinyFlyoutPanel.vue";
import DestinyDrawer from "./components/DestinyDrawer.vue";
import DestinyModalStage from "./components/DestinyModalStage.vue";
import DestinyNodeMatrix from "./components/DestinyNodeMatrix.vue";
import DestinySettingRow from "./components/DestinySettingRow.vue";
import DestinyToast from "./components/DestinyToast.vue";

import { useDestinyAudio } from "./composables/useDestinyAudio.js";
import { useDestinyCursor } from "./composables/useDestinyCursor.js";
import { useDestinyParallax } from "./composables/useDestinyParallax.js";
import { useHoldAction } from "./composables/useHoldAction.js";
import { provideDestinyContext, useDestinyContext } from "./composables/useDestinyContext.js";

const components = {
    DestinyShell,
    DestinyTopNav,
    DestinyNameplate,
    DestinyCursor,
    DestinyArrival,
    DestinyButton,
    DestinyCard,
    DestinyStatBar,
    DestinySlotTile,
    DestinyFlyoutPanel,
    DestinyDrawer,
    DestinyModalStage,
    DestinyNodeMatrix,
    DestinySettingRow,
    DestinyToast,
};

export function install(app) {
    for (const [name, component] of Object.entries(components)) {
        app.component(name, component);
    }
}

export default { install };

export {
    DestinyShell,
    DestinyTopNav,
    DestinyNameplate,
    DestinyCursor,
    DestinyArrival,
    DestinyButton,
    DestinyCard,
    DestinyStatBar,
    DestinySlotTile,
    DestinyFlyoutPanel,
    DestinyDrawer,
    DestinyModalStage,
    DestinyNodeMatrix,
    DestinySettingRow,
    DestinyToast,
    useDestinyAudio,
    useDestinyCursor,
    useDestinyParallax,
    useHoldAction,
    provideDestinyContext,
    useDestinyContext,
};
