import { updateTextStyle } from "./text.js";
import { updateBuzzPowerForRarity } from "./buzzPower.js";
import { updateFrameForRarity } from "./frame.js";
import { getCanvas, CARD_WIDTH, CARD_HEIGHT } from "./canvas.js";
import { sortLayers } from "./layer.js";
import { getCurrentCardType } from "./config.js";
import { cloneCachedImage } from "./preload.js";
import { updateCurrentAttribute } from "./attribute.js";

let rarityRequestId = 0;

const RARITY_LIST = {

    A: [
        {
            id: "star2",
            name: "★2",
            path: "./A_rank2.png"
        },
        {
            id: "star3",
            name: "★3",
            path: "./A_rank3.png"
        },
        {
            id: "star4",
            name: "★4",
            path: "./A_rank4.png"
        }
    ],

    // おねがいの★3・★4はフレームの画像に星が含まれる。
    B: [
        { id: "star2", name: "★2", badge: true },
        { id: "star3", name: "★3" },
        { id: "star4", name: "★4" }
    ]
};

/* ===========================
   初期化
=========================== */

export function initRarity(){

    const rarityArea =
        document.getElementById("rarityArea");

    const raritySelect =
        document.getElementById("rarity");

    const config =
        getCurrentCardType();

    if(!rarityArea || !raritySelect){

        console.error(
            "星数選択のHTML要素が見つかりません"
        );

        return;
    }

    const rarities =
        RARITY_LIST[config.type] || [];

    raritySelect.onchange = null;
    raritySelect.innerHTML = "";
    raritySelect.disabled = false;

    if(rarities.length === 0){

        rarityArea.style.display = "none";

        cancelRarityRequest();
        removeAllRarityObjects();

        return;
    }

    rarityArea.style.display = "block";

    rarities.forEach(rarity => {

        const option =
            document.createElement("option");

        option.value = rarity.id;
        option.textContent = rarity.name;

        raritySelect.appendChild(option);
    });

    const applySelection = () => {
        const selected = rarities.find(rarity => rarity.id === raritySelect.value);
        if(!selected) return;

        if(selected.path){
            drawRarity(selected.path);
            return;
        }

        cancelRarityRequest();
        removeAllRarityObjects();

        if(selected.badge){
            drawTwoStarBadge();
        }
    };

    raritySelect.onchange = () => {
        applySelection();
        updateFrameForRarity();
        updateCurrentAttribute();
        updateBuzzPowerForRarity();
        updateTextStyle();
    };

    raritySelect.value = "star3";
    applySelection();
}

function drawTwoStarBadge(){
    const canvas = getCanvas();
    if(!canvas) return;

    // ★3フレームの右下にある星を覆う、★2用のバッジ。
    const background = new fabric.Path(
        "M 482 952 Q 516 925 564 914 Q 607 904 626 888 " +
        "Q 633 884 643 884 L 678 884 Q 695 884 695 901 " +
        "L 695 987 Q 695 1009 673 1009 L 496 1009 " +
        "Q 478 1009 478 991 L 478 968 Q 478 958 482 952 Z",
        {
            fill: "#fff6dc",
            stroke: "#fffdf6",
            strokeWidth: 3
        }
    );

    const stars = new fabric.Text("★★", {
        left: 596,
        top: 956,
        originX: "center",
        originY: "center",
        angle: -8,
        fontFamily: "sans-serif",
        fontSize: 63,
        lineHeight: 1,
        charSpacing: 60,
        fill: "#ffcf50",
        stroke: "#985818",
        strokeWidth: 1.5,
        paintFirst: "stroke"
    });

    const badge = new fabric.Group([background, stars], {
        selectable: false,
        evented: false
    });

    badge.layerType = "rarityBadge";
    canvas.add(badge);
    sortLayers();
}

/* ===========================
   レアリティ画像描画
=========================== */

function drawRarity(path){

    const canvas =
        getCanvas();

    if(!canvas || !path) return;

    rarityRequestId++;

    const currentRequestId =
        rarityRequestId;

    removeAllRarityObjects();

    console.log(
        "レアリティ素材読込開始:",
        path
    );

    cloneCachedImage(path, img => {

        if(currentRequestId !== rarityRequestId){

            console.log(
                "古いレアリティ読込を無視:",
                path
            );

            return;
        }

        if(!img){

            console.error(
                "レアリティ素材の読み込みに失敗:",
                path
            );

            return;
        }

        removeAllRarityObjects();

        img.set({

            left: CARD_WIDTH / 2,
            top: CARD_HEIGHT / 2,

            originX: "center",
            originY: "center",

            selectable: false,
            evented: false,

            hasControls: false,
            hasBorders: false,

            visible: true,
            opacity: 1

        });

        img.layerType = "rarity";

        canvas.add(img);

        sortLayers();

        canvas.requestRenderAll();

        console.log(
            "レアリティ素材表示完了:",
            path,
            img.width,
            img.height
        );

    });

}

/* ===========================
   現在のレアリティ取得
=========================== */

export function getCurrentRarity(){

    const raritySelect =
        document.getElementById("rarity");

    return raritySelect?.value || "star3";
}

/* ===========================
   読込キャンセル
=========================== */

function cancelRarityRequest(){

    rarityRequestId++;

}

/* ===========================
   レアリティ素材全削除
=========================== */

function removeAllRarityObjects(){

    const canvas =
        getCanvas();

    if(!canvas) return;

    const rarityObjects =
        canvas.getObjects().filter(
            object =>
                object.layerType === "rarity" || object.layerType === "rarityBadge"
        );

    rarityObjects.forEach(object => {

        canvas.remove(object);

    });

    canvas.requestRenderAll();
}
