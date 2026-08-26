package com.clinyes.client.gui;

import net.minecraft.client.font.TextRenderer;
import net.minecraft.client.gui.DrawContext;
import java.util.ArrayList;
import java.util.List;

public class CategoryPanel {
    public String title;
    public int x, y, width;
    public int accentColor;
    public boolean expanded = true;
    public List<ModuleWidget> modules = new ArrayList<>();

    public CategoryPanel(String title, int x, int y, int width, int accentColor) {
        this.title = title;
        this.x = x;
        this.y = y;
        this.width = width;
        this.accentColor = accentColor;
    }

    public ModuleWidget addModule(String name, String id, boolean enabled) {
        ModuleWidget mod = new ModuleWidget(name, id, enabled, this);
        modules.add(mod);
        return mod;
    }

    public void render(DrawContext context, TextRenderer textRenderer, int mouseX, int mouseY, String search) {
        // 1. Header Background & Glow
        context.fill(x, y, x + width, y + 20, 0xEE170F1E);
        context.fill(x, y + 19, x + width, y + 20, accentColor);
        context.drawBorder(x, y, width, 20, 0x33FFFFFF);

        // Header Title
        context.drawText(textRenderer, title, x + 8, y + 6, accentColor, true);

        // Collapse Icon
        String icon = expanded ? "-" : "+";
        context.drawText(textRenderer, icon, x + width - 14, y + 6, 0xFFAAAAAA, false);

        if (!expanded) return;

        // 2. Module Entries List
        int curY = y + 22;
        for (ModuleWidget mod : modules) {
            if (!search.isEmpty() && !mod.name.toLowerCase().contains(search.toLowerCase())) {
                continue;
            }
            mod.render(context, textRenderer, x, curY, width, mouseX, mouseY);
            curY += mod.getHeight();
        }

        // Outer Dark Panel Frame
        context.drawBorder(x, y + 20, width, curY - (y + 20), 0x22FFFFFF);
    }

    public boolean mouseClicked(double mouseX, double mouseY, int button) {
        int curY = y + 22;
        for (ModuleWidget mod : modules) {
            int modHeight = mod.getHeight();
            if (mouseX >= x && mouseX <= x + width && mouseY >= curY && mouseY <= curY + modHeight) {
                return mod.mouseClicked(mouseX, mouseY, curY, width, button);
            }
            curY += modHeight;
        }
        return false;
    }

    public void mouseReleased() {
        for (ModuleWidget mod : modules) {
            mod.sliding = false;
        }
    }

    public boolean mouseDragged(double mouseX, double mouseY) {
        for (ModuleWidget mod : modules) {
            if (mod.sliding) {
                mod.updateSlider(mouseX, x, width);
                return true;
            }
        }
        return false;
    }
}
