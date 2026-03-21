import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';
import { ExtensionPreferences } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import { Keys } from './enums.js';
import { 
    bindSwitch, bindSpin, makeChannelRow, makeSpinRow 
} from './utils.js';


export default class WindowTrailPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        window.set_default_size(600, 700);

        const page = new Adw.PreferencesPage();
        window.add(page);

        page.add(this.buildBehaviourGroup(settings));
        page.add(this.buildAnimationGroup(settings));
        page.add(this.buildColorGroup(settings));
    }

    buildBehaviourGroup(settings) {
        const group = new Adw.PreferencesGroup({ title: 'Behaviour' });

        const modeRow = new Adw.ComboRow({
            title: 'Mode',
            subtitle: 'Clone mode is dynamic but may show visual artifacts',
            model: new Gtk.StringList({ strings: ['Static (Snapshot)', 'Dynamic (Clone)'] }),
        });
        modeRow.selected = settings.get_int(Keys.MODE);
        modeRow.connect('notify::selected', () => settings.set_int(Keys.MODE, modeRow.selected));
        settings.connect(`changed::${Keys.MODE}`, () => { modeRow.selected = settings.get_int(Keys.MODE); });
        group.add(modeRow);

        const intervalRow = makeSpinRow({
            title: 'Render Interval',
            subtitle: 'How often a new ghost is spawned while dragging (ms)',
            lower: 1, upper: 1000, step: 1, page: 10,
        });
        bindSpin(settings, Keys.INTERVAL_MS, intervalRow);
        group.add(intervalRow);

        const copyLimitRow = makeSpinRow({
            title: 'Copy Limit',
            subtitle: 'Max simultaneous trail ghosts per window — 0 means unlimited',
            lower: 0, upper: 10000, step: 1, page: 10,
        });
        bindSpin(settings, Keys.COPY_LIMIT, copyLimitRow);
        group.add(copyLimitRow);

        return group;
    }

    buildAnimationGroup(settings) {
        const group = new Adw.PreferencesGroup({ title: 'Animation' });

        const fadeDurationRow = makeSpinRow({
            title: 'Fade Duration',
            subtitle: 'How long each ghost takes to fade out (ms)',
            lower: 0, upper: 60000, step: 50, page: 100,
        });
        bindSpin(settings, Keys.FADE_DURATION, fadeDurationRow);
        group.add(fadeDurationRow);

        const fadeDelayRow = makeSpinRow({
            title: 'Fade Delay',
            subtitle: 'Delay before the fade out starts (ms)',
            lower: 0, upper: 60000, step: 50, page: 100,
        });
        bindSpin(settings, Keys.FADE_DELAY, fadeDelayRow);
        group.add(fadeDelayRow);

        return group;
    }

    buildColorGroup(settings) {
        const group = new Adw.PreferencesGroup({ title: 'Color' });

        const rainbowRow = new Adw.SwitchRow({
            title: 'Rainbow Mode',
            subtitle: 'Tint each ghost with a random color',
        });
        bindSwitch(settings, Keys.RAINBOW_MODE, rainbowRow);
        group.add(rainbowRow);

        const redRow = makeChannelRow(settings, group, 'Red', Keys.RED_MIN, Keys.RED_MAX);
        const greenRow = makeChannelRow(settings, group, 'Green', Keys.GREEN_MIN, Keys.GREEN_MAX);
        const blueRow = makeChannelRow(settings, group, 'Blue', Keys.BLUE_MIN, Keys.BLUE_MAX);

        const updateSensitivity = () => {
            const on = settings.get_boolean(Keys.RAINBOW_MODE);
            [redRow, greenRow, blueRow].forEach(r => r.set_sensitive(on));
        };
        rainbowRow.connect('notify::active', updateSensitivity);
        updateSensitivity();

        return group;
    }
}