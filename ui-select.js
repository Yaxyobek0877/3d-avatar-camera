/* =========================================================================
 * ui-select.js — reusable custom select (keeps a hidden native <select> in sync)
 * Usage: add class "vk-select" on a <select>, then VkSelect.enhanceAll()
 * ========================================================================= */
(function (global) {
  const OPEN_CLASS = "is-open";
  const instances = new WeakMap();
  const all = new Set();

  function closeOthers(except) {
    all.forEach((inst) => {
      if (inst !== except) inst.close();
    });
  }

  class VkSelect {
    constructor(select) {
      if (!(select instanceof HTMLSelectElement)) {
        throw new TypeError("VkSelect expects a <select> element");
      }
      if (instances.has(select)) return instances.get(select);

      this.select = select;
      this.open = false;

      this.wrap = document.createElement("div");
      this.wrap.className = "vk-select";
      this.wrap.dataset.vkSelect = "1";

      this.trigger = document.createElement("button");
      this.trigger.type = "button";
      this.trigger.className = "vk-select__trigger";
      this.trigger.setAttribute("aria-haspopup", "listbox");
      this.trigger.setAttribute("aria-expanded", "false");

      this.valueEl = document.createElement("span");
      this.valueEl.className = "vk-select__value";

      this.chevron = document.createElement("span");
      this.chevron.className = "vk-select__chevron";
      this.chevron.setAttribute("aria-hidden", "true");
      this.chevron.innerHTML =
        '<svg width="12" height="12" viewBox="0 0 12 12" fill="none">' +
        '<path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" stroke-width="1.6" ' +
        'stroke-linecap="round" stroke-linejoin="round"/></svg>';

      this.trigger.appendChild(this.valueEl);
      this.trigger.appendChild(this.chevron);

      this.list = document.createElement("ul");
      this.list.className = "vk-select__list";
      this.list.setAttribute("role", "listbox");
      this.list.hidden = true;

      // Keep native select for value + change events; hide visually.
      select.classList.add("vk-select__native");
      select.setAttribute("tabindex", "-1");
      select.setAttribute("aria-hidden", "true");

      const parent = select.parentNode;
      parent.insertBefore(this.wrap, select);
      this.wrap.appendChild(this.trigger);
      this.wrap.appendChild(this.list);
      this.wrap.appendChild(select);

      this._onTrigger = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.open) this.close();
        else this.openMenu();
      };
      this._onDoc = (e) => {
        if (!this.wrap.contains(e.target)) this.close();
      };
      this._onKey = (e) => {
        if (!this.open) return;
        if (e.key === "Escape") {
          e.preventDefault();
          this.close();
          this.trigger.focus();
        }
      };
      this._onNativeChange = () => this.syncFromNative();

      this.trigger.addEventListener("click", this._onTrigger);
      document.addEventListener("click", this._onDoc);
      document.addEventListener("keydown", this._onKey);
      select.addEventListener("change", this._onNativeChange);

      this.rebuild();
      instances.set(select, this);
      all.add(this);
    }

    rebuild() {
      this.list.innerHTML = "";
      Array.from(this.select.options).forEach((opt, index) => {
        const li = document.createElement("li");
        li.className = "vk-select__option";
        li.setAttribute("role", "option");
        li.dataset.value = opt.value;
        li.dataset.index = String(index);
        li.textContent = opt.textContent;
        if (opt.disabled) {
          li.classList.add("is-disabled");
          li.setAttribute("aria-disabled", "true");
        }
        if (opt.selected) {
          li.classList.add("is-selected");
          li.setAttribute("aria-selected", "true");
        } else {
          li.setAttribute("aria-selected", "false");
        }
        li.addEventListener("click", (e) => {
          e.stopPropagation();
          if (opt.disabled) return;
          this.setValue(opt.value, true);
          this.close();
          this.trigger.focus();
        });
        this.list.appendChild(li);
      });
      this.syncFromNative();
    }

    syncFromNative() {
      const opt = this.select.options[this.select.selectedIndex];
      this.valueEl.textContent = opt ? opt.textContent : "";
      this.list.querySelectorAll(".vk-select__option").forEach((li) => {
        const selected = li.dataset.value === this.select.value;
        li.classList.toggle("is-selected", selected);
        li.setAttribute("aria-selected", selected ? "true" : "false");
      });
    }

    setValue(value, emitChange) {
      if (this.select.value === value) {
        this.syncFromNative();
        return;
      }
      this.select.value = value;
      this.syncFromNative();
      if (emitChange) {
        this.select.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }

    openMenu() {
      if (this.select.disabled) return;
      closeOthers(this);
      this.open = true;
      this.wrap.classList.add(OPEN_CLASS);
      this.list.hidden = false;
      this.trigger.setAttribute("aria-expanded", "true");
      const selected = this.list.querySelector(".is-selected");
      if (selected) selected.scrollIntoView({ block: "nearest" });
    }

    close() {
      if (!this.open) return;
      this.open = false;
      this.wrap.classList.remove(OPEN_CLASS);
      this.list.hidden = true;
      this.trigger.setAttribute("aria-expanded", "false");
    }

    refresh() {
      this.rebuild();
    }

    destroy() {
      this.close();
      this.trigger.removeEventListener("click", this._onTrigger);
      document.removeEventListener("click", this._onDoc);
      document.removeEventListener("keydown", this._onKey);
      this.select.removeEventListener("change", this._onNativeChange);
      const parent = this.wrap.parentNode;
      if (parent) {
        parent.insertBefore(this.select, this.wrap);
        parent.removeChild(this.wrap);
      }
      this.select.classList.remove("vk-select__native");
      this.select.removeAttribute("tabindex");
      this.select.removeAttribute("aria-hidden");
      instances.delete(this.select);
      all.delete(this);
    }

    static enhance(select) {
      if (!select) return null;
      return instances.get(select) || new VkSelect(select);
    }

    static enhanceAll(root) {
      const scope = root || document;
      scope.querySelectorAll("select.vk-select").forEach((el) => VkSelect.enhance(el));
    }

    static refreshAll() {
      all.forEach((inst) => inst.refresh());
    }

    static get(select) {
      return instances.get(select) || null;
    }
  }

  global.VkSelect = VkSelect;
})(window);
