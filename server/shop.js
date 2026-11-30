function renderPendingNequiOrders(orders = null) {
    if (Array.isArray(orders)) {
        pendingNequiOrdersState = isCamiloAdmin() ? orders : [];
    } else if (!isCamiloAdmin()) {
        pendingNequiOrdersState = [];
    }

    if (openNequiAdminBtn) {
        const showBtn = isCamiloAdmin();
        openNequiAdminBtn.style.display = showBtn ? "inline-block" : "none";
        openNequiAdminBtn.textContent = `Pagos Nequi (${pendingNequiOrdersState.length})`;
    }

    if (!nequiAdminList) return;
    nequiAdminList.innerHTML = "";

    if (!isCamiloAdmin()) {
        nequiAdminList.innerHTML =
            '<div style="color:#f87171;font-size:13px;padding:8px;">Solo la cuenta "camilo" puede validar pagos Nequi.</div>';
        return;
    }

    if (pendingNequiOrdersState.length === 0) {
        nequiAdminList.innerHTML =
            '<div style="color:#94a3b8;font-size:13px;padding:8px;">No hay pagos Nequi pendientes por revisar.</div>';
        return;
    }

    for (const order of pendingNequiOrdersState) {
        const card = document.createElement("div");
        card.className = "admin-order-card";
        card.innerHTML = `
            <div class="admin-order-top">
                <span>Jugador: <strong style="color:#38bdf8;">${order.username}</strong></span>
                <span style="color:#facc15;">$${Number(order.cop || 0).toLocaleString("es-CO")} COP → ${order.gems} 💎</span>
            </div>
            <div>Comprobante: <strong>${order.receiptCode}</strong> • Ref: <span>${order.orderId}</span></div>
            <div style="color:#94a3b8;font-size:11px;">${order.createdAt ? new Date(order.createdAt).toLocaleString("es-CO") : ""}</div>
            <div class="admin-order-actions">
                <button type="button" class="reject-btn" data-action="reject">Rechazar</button>
                <button type="button" class="approve-btn" data-action="approve">Aprobar (+${order.gems} 💎)</button>
            </div>
        `;

        card.querySelector('[data-action="approve"]').addEventListener("click", () => {
            if (socket && socket.readyState === WebSocket.OPEN) {
                socket.send(
                    JSON.stringify({
                        type: "moderate_nequi_order",
                        orderKey: order.orderKey,
                        decision: "approve"
                    })
                );
            }
        });

        card.querySelector('[data-action="reject"]').addEventListener("click", () => {
            if (socket && socket.readyState === WebSocket.OPEN) {
                socket.send(
                    JSON.stringify({
                        type: "moderate_nequi_order",
                        orderKey: order.orderKey,
                        decision: "reject"
                    })
                );
            }
        });

        nequiAdminList.appendChild(card);
    }
}

if (openNequiAdminBtn) {
    openNequiAdminBtn.addEventListener("click", () => {
        if (!isCamiloAdmin()) return;
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "get_pending_nequi_orders" }));
        }
        renderPendingNequiOrders();
        if (nequiAdminModal) nequiAdminModal.classList.add("open");
    });
}

if (refreshNequiAdminBtn) {
    refreshNequiAdminBtn.addEventListener("click", () => {
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "get_pending_nequi_orders" }));
        }
    });
}

if (closeNequiAdminBtn) {
    closeNequiAdminBtn.addEventListener("click", () => {
        if (nequiAdminModal) nequiAdminModal.classList.remove("open");
    });
}
function syncNequiPanelUi() {
    if (nequiTargetPhone) nequiTargetPhone.textContent = NEQUI_CONFIG.phone;
    if (nequiTargetHolder) nequiTargetHolder.textContent = NEQUI_CONFIG.holder;
    if (nequiCheckoutLink) nequiCheckoutLink.href = NEQUI_CONFIG.checkoutUrl;

    const selectedPkgId = nequiPackageSelect ? nequiPackageSelect.value : "pkg_10";
    const pkg = GEM_PACKAGES[selectedPkgId] || GEM_PACKAGES.pkg_10;
    if (nequiPackagePriceLabel) {
        nequiPackagePriceLabel.textContent = pkg.label;
    }

    if (!currentNequiRef) {
        currentNequiRef = generateNequiReference();
    }
    if (nequiOrderRef) {
        nequiOrderRef.textContent = currentNequiRef;
    }
}

function isFullscreenMode() {
    return Boolean(document.fullscreenElement === canvasStage || pseudoFullscreenActive);
}

function syncFullscreenUi() {
    ensureFullscreenStyles();
    const active = isFullscreenMode();
    document.body.classList.toggle("is-game-fullscreen", active);
    if (canvasStage) {
        canvasStage.classList.toggle("pseudo-fullscreen", pseudoFullscreenActive);
    }
    if (fullscreenIconExpand) {
        fullscreenIconExpand.style.display = active ? "none" : "block";
    }
    if (fullscreenIconExit) {
        fullscreenIconExit.style.display = active ? "block" : "none";
    }
    if (fullscreenBtn) {
        const label = active ? "Salir de pantalla completa" : "Pantalla completa";
        fullscreenBtn.title = label;
        fullscreenBtn.setAttribute("aria-label", label);
    }
}

async function enterGameFullscreen() {
    if (!canvasStage) return;
    try {
        if (document.fullscreenElement !== canvasStage && canvasStage.requestFullscreen) {
            await canvasStage.requestFullscreen();
            pseudoFullscreenActive = false;
        } else {
            pseudoFullscreenActive = true;
        }
    } catch (_) {
        pseudoFullscreenActive = true;
    }
    syncFullscreenUi();
}

async function exitGameFullscreen() {
    pseudoFullscreenActive = false;
    try {
        if (document.fullscreenElement && document.exitFullscreen) {
            await document.exitFullscreen();
        }
    } catch (_) { }
    syncFullscreenUi();
}

function toggleGameFullscreen() {
    if (isFullscreenMode()) {
        exitGameFullscreen();
    } else {
        enterGameFullscreen();
    }
}

if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleGameFullscreen();
    });
}

document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement !== canvasStage) {
        pseudoFullscreenActive = false;
    }
    syncFullscreenUi();
});

syncFullscreenUi();

function syncSessionButtons() {
    const isLogged = Boolean(loggedInAccount);
    if (logoutBtn) logoutBtn.style.display = isLogged ? "inline-block" : "none";
    if (logoutTopBtn) logoutTopBtn.style.display = isLogged ? "inline-block" : "none";
    if (usernameInput) usernameInput.disabled = isLogged;
    syncAdminAndEditorUi();
}

function anyModalOpen() {
    const authOpen = authModal && authModal.classList.contains("open");
    const profOpen = profileModal && profileModal.classList.contains("open");
    const inspOpen = inspectModal && inspectModal.classList.contains("open");
    const titlesOpen = titlesModal && titlesModal.classList.contains("open");
    const rankOpen = rankingModal && rankingModal.classList.contains("open");
    const shopOpen = shopModal && shopModal.classList.contains("open");
    const nequiAdminOpen = nequiAdminModal && nequiAdminModal.classList.contains("open");
    const clanOpen = document.getElementById("clanModal")?.classList.contains("open");
    const cmdOpen = document.getElementById("commandsTabModal")?.classList.contains("open");
    return Boolean(authOpen || profOpen || inspOpen || titlesOpen || rankOpen || shopOpen || nequiAdminOpen || clanOpen || cmdOpen);
}

function isShopItemEquipped(item) {
    if (!item) return false;
    if (item.kind === "color") return profile.color === item.value;
    if (item.kind === "hat") return profile.hat === item.value;
    if (item.kind === "accessory") return profile.equippedAccessory === item.value;
    return false;
}

function populateCustomizationSelects() {
    const unlockedSet = new Set(Array.isArray(profile.unlockedItems) ? profile.unlockedItems : []);

    if (colorSelect) {
        colorSelect.innerHTML = "";
        const options = [
            ...BASE_COLORS,
            ...SHOP_CATALOG
                .filter((i) => i.kind === "color" && unlockedSet.has(i.id))
                .map((i) => ({ value: i.value, label: `${i.name} (Tienda)` }))
        ];
        for (const optData of options) {
            const opt = document.createElement("option");
            opt.value = optData.value;
            opt.textContent = optData.label;
            colorSelect.appendChild(opt);
        }
        colorSelect.value = profile.color;
    }

    if (hatSelect) {
        hatSelect.innerHTML = "";
        const options = [
            ...BASE_HATS,
            ...SHOP_CATALOG
                .filter((i) => i.kind === "hat" && unlockedSet.has(i.id))
                .map((i) => ({ value: i.value, label: `${i.name} (Tienda)` }))
        ];
        for (const optData of options) {
            const opt = document.createElement("option");
            opt.value = optData.value;
            opt.textContent = optData.label;
            hatSelect.appendChild(opt);
        }
        hatSelect.value = profile.hat;
    }

    if (accessorySelect) {
        accessorySelect.innerHTML = "";
        const options = [
            ...BASE_ACCESSORIES,
            ...SHOP_CATALOG
                .filter((i) => i.kind === "accessory" && unlockedSet.has(i.id))
                .map((i) => ({ value: i.value, label: `${i.name} (Tienda)` }))
        ];
        for (const optData of options) {
            const opt = document.createElement("option");
            opt.value = optData.value;
            opt.textContent = optData.label;
            accessorySelect.appendChild(opt);
        }
        accessorySelect.value = profile.equippedAccessory || "none";
    }
}

function renderShopModal(noticeOverride = null) {
    if (!shopList) return;

    if (shopBreadsBalance) {
        shopBreadsBalance.textContent = Number(profile.breads || 0).toLocaleString("es-CO");
    }
    if (shopGemsBalance) {
        shopGemsBalance.textContent = Number(profile.gems || 0).toLocaleString("es-CO");
    }
    if (shopFirstsBalance) {
        shopFirstsBalance.textContent = Number(profile.firsts || 0).toLocaleString("es-CO");
    }

    syncNequiPanelUi();

    if (shopTabBreadsBtn && shopTabAccessoriesBtn) {
        shopTabBreadsBtn.className =
            activeShopTab === "breads" ? "shop-tab active" : "shop-tab secondary";
        shopTabAccessoriesBtn.className =
            activeShopTab === "accessories" ? "shop-tab active" : "shop-tab secondary";
    }

    if (shopNotice) {
        if (noticeOverride) {
            shopNotice.textContent = noticeOverride;
        } else if (!loggedInAccount) {
            shopNotice.textContent = "Inicia sesión con tu cuenta para guardar tus Panes (🥖), Gemas (💎) y compras.";
        } else if (activeShopTab === "breads") {
            shopNotice.textContent = "Paga con los Panes (🥖) que recoges en el mapa. ¡Tus Firsts nunca se gastan!";
        } else {
            shopNotice.textContent = "Compra accesorios especiales con Gemas (💎) o recarga saldo mediante Nequi.";
        }
    }

    const unlockedSet = new Set(Array.isArray(profile.unlockedItems) ? profile.unlockedItems : []);
    const items = SHOP_CATALOG.filter((item) => item.tab === activeShopTab);

    shopList.innerHTML = "";

    for (const item of items) {
        const owned = unlockedSet.has(item.id);
        const equipped = isShopItemEquipped(item);

        const row = document.createElement("div");
        row.className = [
            "shop-item",
            owned ? "owned" : "",
            equipped ? "equipped" : ""
        ]
            .filter(Boolean)
            .join(" ");

        const info = document.createElement("div");
        info.className = "shop-item-info";

        const swatch = document.createElement("div");
        swatch.className = "shop-swatch";
        if (item.kind === "color") {
            swatch.style.background = item.value;
        } else if (item.kind === "hat") {
            swatch.style.background = "#1e293b";
            swatch.textContent = item.value === "halo" ? "😇" : "🕶️";
        } else {
            swatch.style.background = "#1e293b";
            swatch.textContent = item.value === "aura_frost" ? "❄️" : "✨";
        }

        const textBox = document.createElement("div");
        const titleEl = document.createElement("strong");
        titleEl.textContent = item.name;
        const descEl = document.createElement("div");
        descEl.className = "shop-item-desc";
        descEl.textContent = item.desc;

        textBox.appendChild(titleEl);
        textBox.appendChild(descEl);

        info.appendChild(swatch);
        info.appendChild(textBox);

        const actions = document.createElement("div");
        actions.className = "shop-item-actions";

        if (owned) {
            const equipBtn = document.createElement("button");
            equipBtn.type = "button";
            equipBtn.className = equipped ? "equip-btn equipped" : "equip-btn";
            equipBtn.textContent = equipped ? "Equipado" : "Equipar";
            equipBtn.addEventListener("click", () => {
                if (equipped) return;
                if (item.kind === "color") profile.color = item.value;
                if (item.kind === "hat") profile.hat = item.value;
                if (item.kind === "accessory") profile.equippedAccessory = item.value;

                player.color = profile.color;
                player.hat = profile.hat;
                player.equippedAccessory = profile.equippedAccessory;
                saveProfile();
                sendPlayerState();

                if (socket && socket.readyState === WebSocket.OPEN && loggedInAccount) {
                    socket.send(JSON.stringify({ type: "shop_equip", itemId: item.id }));
                }
                renderShopModal(`Equipaste "${item.name}".`);
            });
            actions.appendChild(equipBtn);
        } else {
            const priceLabel =
                item.currency === "gems" ? `${item.price} 💎` : `${item.price} 🥖`;
            const canAfford =
                item.currency === "gems"
                    ? Number(profile.gems || 0) >= item.price
                    : Number(profile.breads || 0) >= item.price;

            const buyBtn = document.createElement("button");
            buyBtn.type = "button";
            buyBtn.textContent = `Comprar (${priceLabel})`;
            buyBtn.disabled = !loggedInAccount || !canAfford;
            if (!loggedInAccount || !canAfford) {
                buyBtn.style.opacity = "0.55";
            }

            buyBtn.addEventListener("click", () => {
                if (!loggedInAccount) {
                    renderShopModal("Inicia sesión con tu cuenta para comprar en la tienda.");
                    return;
                }
                if (!canAfford) {
                    renderShopModal(
                        item.currency === "gems"
                            ? `Necesitas ${item.price} 💎 para comprar "${item.name}". Usa "Recargar 💎 por Nequi".`
                            : `Necesitas ${item.price} 🥖 (panes) para comprar "${item.name}".`
                    );
                    return;
                }

                if (socket && socket.readyState === WebSocket.OPEN) {
                    socket.send(JSON.stringify({ type: "shop_buy", itemId: item.id }));
                } else {
                    if (item.currency === "gems") {
                        profile.gems -= item.price;
                    } else {
                        profile.breads -= item.price;
                    }
                    if (!profile.unlockedItems.includes(item.id)) {
                        profile.unlockedItems.push(item.id);
                    }
                    saveProfile();
                    renderShopModal(`¡Compraste "${item.name}"!`);
                }
            });

            actions.appendChild(buyBtn);
        }

        row.appendChild(info);
        row.appendChild(actions);
        shopList.appendChild(row);
    }
}

if (openShopBtn && shopModal) {
    openShopBtn.addEventListener("click", () => {
        currentNequiRef = generateNequiReference();
        renderShopModal();
        shopModal.classList.add("open");
    });
}

if (closeShopBtn && shopModal) {
    closeShopBtn.addEventListener("click", () => {
        shopModal.classList.remove("open");
    });
}

if (toggleNequiBtn && nequiPanel) {
    toggleNequiBtn.addEventListener("click", () => {
        const isHidden = nequiPanel.style.display === "none";
        if (isHidden) {
            currentNequiRef = generateNequiReference();
        }
        nequiPanel.style.display = isHidden ? "flex" : "none";
        syncNequiPanelUi();
    });
}

if (nequiPackageSelect) {
    nequiPackageSelect.addEventListener("change", () => {
        syncNequiPanelUi();
    });
}

if (confirmNequiPaymentBtn) {
    confirmNequiPaymentBtn.addEventListener("click", () => {
        if (!loggedInAccount) {
            renderShopModal("Inicia sesión con tu cuenta antes de registrar un pago por Nequi.");
            return;
        }

        const receiptCode = nequiReceiptInput ? nequiReceiptInput.value.trim() : "";
        if (receiptCode.length < 4) {
            renderShopModal("Ingresa el código o comprobante del pago Nequi (mínimo 4 caracteres).");
            return;
        }

        const packageId = nequiPackageSelect ? nequiPackageSelect.value : "pkg_10";
        if (!currentNequiRef) {
            currentNequiRef = generateNequiReference();
        }

        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(
                JSON.stringify({
                    type: "nequi_payment_submit",
                    packageId,
                    reference: currentNequiRef,
                    receiptCode
                })
            );
            if (nequiReceiptInput) nequiReceiptInput.value = "";
            currentNequiRef = generateNequiReference();
            syncNequiPanelUi();
        } else {
            renderShopModal("No hay conexión activa con el servidor para validar el pago Nequi.");
        }
    });
}

if (shopTabBreadsBtn) {
    shopTabBreadsBtn.addEventListener("click", () => {
        activeShopTab = "breads";
        renderShopModal();
    });
}

if (shopTabAccessoriesBtn) {
    shopTabAccessoriesBtn.addEventListener("click", () => {
        activeShopTab = "accessories";
        renderShopModal();
    });
}