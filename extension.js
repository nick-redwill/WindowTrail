import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

import Cogl from 'gi://Cogl';
import GLib from 'gi://GLib';
import Clutter from 'gi://Clutter';

import { Keys, Mode } from './enums.js';
import { rand, timeMs } from './utils.js';

export default class WindowTrailExtension extends Extension {
    enable() {
        this._lastRender = timeMs();
        this._data = [];

        // Connect to every window that already exists
        for (const win of global.get_window_actors()) {
            this._watchWindow(win.meta_window);
        }

        // Watch windows that open in the future
        this._wmSignal = global.window_manager.connect('map', (wm, actor) => {
            this._watchWindow(actor.meta_window);
        });

        // Windows get restacked when they become focused, unfocused, etc
        // Thats why we have to always ensure the trail layer is behind the actor 
        this._restackedSignal = global.display.connect('restacked', () => {
            for (const { layer, source } of this._data) {
                if (!source || !layer) continue;
                
                const parent = source.get_parent();
                if (parent) parent.set_child_below_sibling(layer, source);
            }
        });
    }

    _watchWindow(metaWindow) {
        const source = metaWindow.get_compositor_private();
        if (!source) return;

        // Creating special layer behind the window actor for
        // drawing clones
        const layer = new Clutter.Actor({ name: 'trail-layer' });
        source.get_parent().insert_child_below(layer, source);

        const id = metaWindow.connect('position-changed', (win) => {
            // Skipping if its not user dragging
            if (!global.display.is_grabbed()) return;

            const settings = this.getSettings();
            const intervalMs = settings.get_int(Keys.INTERVAL_MS);
            
            const currentTime = timeMs();
            if (currentTime - this._lastRender < intervalMs) return;
            this._lastRender = currentTime;

            const copyLimit = settings.get_int(Keys.COPY_LIMIT);
            const mode = settings.get_int(Keys.MODE);
            const rainbowMode = settings.get_boolean(Keys.RAINBOW_MODE);

            const fadeDelay = settings.get_int(Keys.FADE_DELAY);
            const fadeDuration = settings.get_int(Keys.FADE_DURATION);

            const src = win.get_compositor_private();
            if (!src) return;

            if (copyLimit > 0 && layer.get_n_children() >= copyLimit) {
                layer.get_first_child()?.destroy();
            }

            let snapshot;
            if (mode === Mode.STATIC) {
                // Creating a static copy
                const content = src.paint_to_content(null);
                snapshot = new Clutter.Actor({ width: src.width, height: src.height, content });
            } else {
                // Creating a full clone
                snapshot = new Clutter.Clone({ source: src });
            }

            snapshot.set_position(src.x, src.y);
            layer.add_child(snapshot);
            global.window_group.set_child_below_sibling(layer, source);
 
            if (rainbowMode) {
                snapshot.add_effect(new Clutter.ColorizeEffect({
                    tint: new Cogl.Color({
                        red:   rand(settings.get_int(Keys.RED_MIN),   settings.get_int(Keys.RED_MAX)),
                        green: rand(settings.get_int(Keys.GREEN_MIN), settings.get_int(Keys.GREEN_MAX)),
                        blue:  rand(settings.get_int(Keys.BLUE_MIN),  settings.get_int(Keys.BLUE_MAX)),
                    }),
                }));
            }

            let timeoutId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, fadeDelay, () => {
                snapshot.ease({
                    opacity: 0,
                    duration: fadeDuration,
                    mode: Clutter.AnimationMode.EASE_IN_QUAD,
                    onComplete: () => snapshot.destroy(),
                });
                return GLib.SOURCE_REMOVE;
            });
            // If the snapshot is destroyed, remove the timeout
            snapshot.connect('destroy', () => {
                if (timeoutId) { GLib.source_remove(timeoutId); timeoutId = null; }
            });
        });
        
        // Destroying layer when window is closed
        const destroyId = metaWindow.connect('unmanaged', () => layer.destroy());
        this._data.push({ metaWindow, source, layer, id, destroyId });
    }

    disable() {
        if (this._restackedSignal) {
            global.display.disconnect(this._restackedSignal);
            this._restackedSignal = null;
        }

        for (const { layer } of this._data ) {
            layer.destroy();
        }

        for (const { metaWindow, id, destroyId } of this._data) {
            metaWindow.disconnect(id);
            metaWindow.disconnect(destroyId);
        }
        this._data = [];

        if (this._wmSignal) {
            global.window_manager.disconnect(this._wmSignal);
            this._wmSignal = null;
        }
    }
}