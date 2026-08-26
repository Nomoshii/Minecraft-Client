package com.clinyes.client.gui;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.text.Text;
import org.lwjgl.glfw.GLFW;
import java.util.ArrayList;
import java.util.List;

public class ClinyesClickGuiScreen extends Screen {

    private final List<CategoryPanel> panels = new ArrayList<>();
    private String searchQuery = "";
    private CategoryPanel draggingPanel = null;
    private int dragOffsetX = 0;
    private int dragOffsetY = 0;

    public ClinyesClickGuiScreen() {
        super(Text.literal("Clinyes In-Game Client"));
    }

    @Override
    protected void init() {
        panels.clear();
        int startX = 20;
        int panelWidth = 135;
        int gap = 10;

        // 1. COMBAT & PLAYER UTILITIES (Crimson Accent)
        CategoryPanel combatPanel = new CategoryPanel("COMBAT & ASSIST", startX, 42, panelWidth, 0xFFFF3D7A);
        combatPanel.addModule("Aim Angle Guide", "aim_guide", true)
            .addSlider("Aim FOV", 15, 120, 45)
            .addSlider("Track Speed", 1, 10, 6);
        combatPanel.addModule("Hero Target Lock", "target_lock", true);
        combatPanel.addModule("Auto-Combo Pacer", "combo_pacer", true);
        combatPanel.addModule("Auto-Totem Alert", "totem_alert", true)
            .addSlider("Swap HP %", 10, 80, 35)
            .addSlider("Swap Delay ms", 0, 150, 25);
        combatPanel.addModule("Crit Apex Helper", "crit_apex", true);
        combatPanel.addModule("W-Tap Rhythm", "wtap", false).addSlider("Interval ms", 50, 250, 100);
        combatPanel.addModule("Hit Reach Display", "reach", true);
        panels.add(combatPanel);

        // 2. RENDER & VISUALS (Cyan Accent)
        CategoryPanel renderPanel = new CategoryPanel("RENDER & VISUALS", startX + (panelWidth + gap), 42, panelWidth, 0xFF00D2FF);
        renderPanel.addModule("Fullbright", "gamma", true);
        renderPanel.addModule("Smooth Zoom", "zoom", true).addSlider("Zoom FOV", 10, 80, 30);
        renderPanel.addModule("4K Skybox & Nebula", "custom_sky", true);
        renderPanel.addModule("Time Lock (Sunset)", "time_lock", true);
        renderPanel.addModule("Iris Shaders", "shaders", true);
        renderPanel.addModule("Dynamic FPS", "fps_limit", true);
        renderPanel.addModule("3D Hitboxes", "hitboxes", false);
        renderPanel.addModule("Item Physics 3D", "item_physics", true);
        panels.add(renderPanel);

        // 3. HUD & OVERLAYS (Amber Accent)
        CategoryPanel hudPanel = new CategoryPanel("HUD & OVERLAYS", startX + (panelWidth + gap) * 2, 42, panelWidth, 0xFFFFB800);
        hudPanel.addModule("Clean Keystrokes", "keystrokes", true).addSlider("Key Scale", 50, 150, 100);
        hudPanel.addModule("Armor Status", "armor_hud", true);
        hudPanel.addModule("Simple HUD", "simple_hud", true).addSlider("Text Size", 8, 16, 10);
        hudPanel.addModule("AppleSkin HUD", "appleskin", true);
        hudPanel.addModule("Combo Counter", "combo_hud", true);
        hudPanel.addModule("Potion Timers", "potion_hud", true);
        hudPanel.addModule("Cooldown Alerts", "cooldowns", true);
        panels.add(hudPanel);

        // 4. CONTROLS & MOVEMENT (Purple Accent)
        CategoryPanel movePanel = new CategoryPanel("CONTROLS", startX + (panelWidth + gap) * 3, 42, panelWidth, 0xFFA855F7);
        movePanel.addModule("Toggle Sprint", "sprint", true);
        movePanel.addModule("Freelook 360", "freelook", true);
        movePanel.addModule("Strafe Guide", "strafe", false).addSlider("Angle °", 25, 65, 45);
        movePanel.addModule("Auto Jump", "autojump", false);
        movePanel.addModule("Raw Mouse Input", "raw_mouse", true);
        panels.add(movePanel);

        // 5. PERFORMANCE (Emerald Accent)
        CategoryPanel perfPanel = new CategoryPanel("PERFORMANCE", startX + (panelWidth + gap) * 4, 42, panelWidth, 0xFF10B981);
        perfPanel.addModule("Sodium Engine", "sodium", true);
        perfPanel.addModule("Entity Culling", "culling", true);
        perfPanel.addModule("Lithium Optimizer", "lithium", true);
        perfPanel.addModule("FerriteCore", "ferrite", true);
        perfPanel.addModule("ImmediatelyFast", "fast_hud", true);
        panels.add(perfPanel);
    }

    public void applyPreset(String preset) {
        // Instant profile configuration presets
        if ("PvP".equalsIgnoreCase(preset)) {
            for (CategoryPanel p : panels) {
                for (ModuleWidget m : p.modules) {
                    if (m.id.equals("aim_guide") || m.id.equals("combo_pacer") || m.id.equals("totem_alert") ||
                        m.id.equals("gamma") || m.id.equals("keystrokes") || m.id.equals("sprint") || m.id.equals("sodium")) {
                        m.enabled = true;
                    }
                }
            }
        }
    }

    @Override
    public void render(DrawContext context, int mouseX, int mouseY, float delta) {
        this.renderBackground(context, mouseX, mouseY, delta);

        // Top Navigation Bar
        context.fill(0, 0, this.width, 32, 0xDD0D0714);
        context.fill(0, 31, this.width, 32, 0x44FFFFFF);

        // Brand Title
        context.drawText(this.textRenderer, "CLINYES CLIENT", 16, 11, 0xFFFF7A3D, true);
        context.drawText(this.textRenderer, "IN-GAME MASTER CLICKGUI", 108, 11, 0xFF8A6577, false);

        // Search Display
        String searchDisplay = searchQuery.isEmpty() ? "Type to search..." : "Search: " + searchQuery;
        context.drawText(this.textRenderer, searchDisplay, this.width - 180, 11, 0xFFAAAAAA, false);

        // Render Category Panels
        for (CategoryPanel panel : panels) {
            panel.render(context, this.textRenderer, mouseX, mouseY, searchQuery);
        }

        super.render(context, mouseX, mouseY, delta);
    }

    @Override
    public boolean mouseClicked(double mouseX, double mouseY, int button) {
        for (int i = panels.size() - 1; i >= 0; i--) {
            CategoryPanel panel = panels.get(i);
            if (mouseX >= panel.x && mouseX <= panel.x + panel.width && mouseY >= panel.y && mouseY <= panel.y + 20) {
                if (button == GLFW.GLFW_MOUSE_BUTTON_LEFT) {
                    draggingPanel = panel;
                    dragOffsetX = (int) mouseX - panel.x;
                    dragOffsetY = (int) mouseY - panel.y;
                    panels.remove(i);
                    panels.add(panel);
                    return true;
                } else if (button == GLFW.GLFW_MOUSE_BUTTON_RIGHT) {
                    panel.expanded = !panel.expanded;
                    return true;
                }
            }
            if (panel.expanded && panel.mouseClicked(mouseX, mouseY, button)) {
                return true;
            }
        }
        return super.mouseClicked(mouseX, mouseY, button);
    }

    @Override
    public boolean mouseReleased(double mouseX, double mouseY, int button) {
        draggingPanel = null;
        for (CategoryPanel panel : panels) {
            panel.mouseReleased();
        }
        return super.mouseReleased(mouseX, mouseY, button);
    }

    @Override
    public boolean mouseDragged(double mouseX, double mouseY, int button, double deltaX, double deltaY) {
        if (draggingPanel != null) {
            draggingPanel.x = (int) mouseX - dragOffsetX;
            draggingPanel.y = (int) mouseY - dragOffsetY;
            return true;
        }
        for (CategoryPanel panel : panels) {
            if (panel.mouseDragged(mouseX, mouseY)) {
                return true;
            }
        }
        return super.mouseDragged(mouseX, mouseY, button, deltaX, deltaY);
    }

    @Override
    public boolean charTyped(char chr, int modifiers) {
        searchQuery += chr;
        return true;
    }

    @Override
    public boolean keyPressed(int keyCode, int scanCode, int modifiers) {
        if (keyCode == GLFW.GLFW_KEY_BACKSPACE && !searchQuery.isEmpty()) {
            searchQuery = searchQuery.substring(0, searchQuery.length() - 1);
            return true;
        }
        if (keyCode == GLFW.GLFW_KEY_ESCAPE || keyCode == GLFW.GLFW_KEY_RIGHT_SHIFT) {
            this.close();
            return true;
        }
        return super.keyPressed(keyCode, scanCode, modifiers);
    }

    @Override
    public boolean shouldPause() {
        return false;
    }
}
