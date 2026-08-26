package com.clinyes.client.gui;

import net.minecraft.client.font.TextRenderer;
import net.minecraft.client.gui.DrawContext;
import org.lwjgl.glfw.GLFW;
import java.util.ArrayList;
import java.util.List;

public class ModuleWidget {
    public String name;
    public String id;
    public boolean enabled;
    public boolean settingsOpen = false;
    public CategoryPanel parent;
    public List<SliderSetting> sliders = new ArrayList<>();
    public boolean sliding = false;
    private SliderSetting activeSlider = null;

    public ModuleWidget(String name, String id, boolean enabled, CategoryPanel parent) {
        this.name = name;
        this.id = id;
        this.enabled = enabled;
        this.parent = parent;
    }

    public ModuleWidget addSlider(String label, int min, int max, int val) {
        sliders.add(new SliderSetting(label, min, max, val));
        return this;
    }

    public int getHeight() {
        if (!settingsOpen || sliders.isEmpty()) return 20;
        return 20 + (sliders.size() * 18);
    }

    public void render(DrawContext context, TextRenderer textRenderer, int px, int py, int pWidth, int mouseX, int mouseY) {
        boolean hovered = mouseX >= px && mouseX <= px + pWidth && mouseY >= py && mouseY <= py + 19;

        // Button background
        int bg = enabled ? 0xCC201328 : 0xAA110814;
        if (hovered) bg = enabled ? 0xDD2D1A38 : 0xDD1B0D22;
        context.fill(px + 2, py, px + pWidth - 2, py + 19, bg);

        // Enabled Accent Left Bar
        if (enabled) {
            context.fill(px + 2, py, px + 4, py + 19, parent.accentColor);
        }

        // Module Text Name
        int textColor = enabled ? 0xFFFFFFFF : 0xFF7A6880;
        context.drawText(textRenderer, name, px + 8, py + 6, textColor, false);

        // Status Badge / Expand indicator
        if (!sliders.isEmpty()) {
            String arrow = settingsOpen ? "v" : ">";
            context.drawText(textRenderer, arrow, px + pWidth - 14, py + 6, 0xFF666666, false);
        }

        // Render In-Line Sliders
        if (settingsOpen && !sliders.isEmpty()) {
            int sY = py + 20;
            for (SliderSetting slider : sliders) {
                context.fill(px + 4, sY, px + pWidth - 4, sY + 16, 0xEE0D0610);
                context.drawText(textRenderer, slider.label + ": " + slider.value, px + 8, sY + 4, 0xFFAAAAAA, false);

                // Slider fill bar
                float progress = (float)(slider.value - slider.min) / (slider.max - slider.min);
                int fillW = (int)((pWidth - 20) * progress);
                context.fill(px + 8, sY + 13, px + 8 + fillW, sY + 15, parent.accentColor);

                sY += 18;
            }
        }
    }

    public boolean mouseClicked(double mouseX, double mouseY, int py, int pWidth, int button) {
        if (mouseY >= py && mouseY <= py + 19) {
            if (button == GLFW.GLFW_MOUSE_BUTTON_LEFT) {
                this.enabled = !this.enabled;
                return true;
            } else if (button == GLFW.GLFW_MOUSE_BUTTON_RIGHT && !sliders.isEmpty()) {
                this.settingsOpen = !this.settingsOpen;
                return true;
            }
        } else if (settingsOpen) {
            int sY = py + 20;
            for (SliderSetting slider : sliders) {
                if (mouseY >= sY && mouseY <= sY + 16) {
                    this.sliding = true;
                    this.activeSlider = slider;
                    updateSlider(mouseX, parent.x, pWidth);
                    return true;
                }
                sY += 18;
            }
        }
        return false;
    }

    public void updateSlider(double mouseX, int px, int pWidth) {
        if (activeSlider == null) return;
        double relX = Math.max(0, Math.min(mouseX - (px + 8), pWidth - 20));
        float pct = (float) (relX / (pWidth - 20));
        activeSlider.value = activeSlider.min + Math.round(pct * (activeSlider.max - activeSlider.min));
    }

    public static class SliderSetting {
        public String label;
        public int min, max, value;

        public SliderSetting(String label, int min, int max, int value) {
            this.label = label;
            this.min = min;
            this.max = max;
            this.value = value;
        }
    }
}
