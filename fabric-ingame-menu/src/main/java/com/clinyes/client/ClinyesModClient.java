package com.clinyes.client;

import com.clinyes.client.gui.ClinyesClickGuiScreen;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.fabricmc.fabric.api.client.keybinding.v1.KeyBindingHelper;
import net.minecraft.client.option.KeyBinding;
import net.minecraft.client.util.InputUtil;
import org.lwjgl.glfw.GLFW;

public class ClinyesModClient implements ClientModInitializer {

    public static final String MOD_ID = "clinyes-menu";
    private static KeyBinding openMenuKey;

    @Override
    public void onInitializeClient() {
        // Register Right Shift keybind to open the ClickGUI menu
        openMenuKey = KeyBindingHelper.registerKeyBinding(new KeyBinding(
            "key.clinyes.open_menu",
            InputUtil.Type.KEYSYM,
            GLFW.GLFW_KEY_RIGHT_SHIFT,
            "category.clinyes"
        ));

        // Listen for client tick events to trigger the screen
        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            while (openMenuKey.wasPressed()) {
                if (client.currentScreen == null) {
                    client.setScreen(new ClinyesClickGuiScreen());
                }
            }
        });
    }
}
