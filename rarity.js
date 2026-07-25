import { updateTextStyle } from "./text.js";
import { updateBuzzPowerForRarity } from "./buzzPower.js";
import { updateFrameForRarity } from "./frame.js";
import { getCanvas } from "./canvas.js";
import { sortLayers } from "./layer.js";
import { getCurrentCardType } from "./config.js";
import { cloneCachedImage } from "./preload.js";
import { updateCurrentAttribute } from "./attribute.js";

let rarityObject = null;
let rarityRequestId = 0;

const CARD_WIDTH = 697;
const CARD_HEIGHT = 1016;

const RARITY_LIST = {

    A: [
        {
            id: "star2",
            name: "★★　２",
            path: "./A_rank2.png"
        },
        {
            id: "star3",
            name: "★★★　３",
            path: "./A_rank3.png"
        },
        {
            id: "star4",
            name: "★★★★　４",
            path: "./A_rank4.png"
        }
    ],

    B: [
        {
            id: "star3",
            name: "★★★　３",
            path: "./B_rank3.png"
        },
        {
            id: "star4",
            name: "★★★★　４",
            path: "./B_rank4.png"
        }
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

    /* ===========================
       星数変更
    =========================== */

    raritySelect.onchange = () => {

        const selected =
            rarities.find(
                rarity =>
                    rarity.id === raritySelect.value
            );

        if(!selected) return;

        if(selected.path){

            drawRarity(selected.path);

        }else{

            cancelRarityRequest();
            removeAllRarityObjects();
        }

        requestAnimationFrame(() => {

            updateFrameForRarity();

            requestAnimationFrame(() => {

                updateCurrentAttribute();
                updateBuzzPowerForRarity();
                updateTextStyle();

            });

        });
    };

    /* ===========================
       初期値
    =========================== */

    raritySelect.value = "star3";

    const defaultRarity =
        rarities.find(
            rarity =>
                rarity.id === raritySelect.value
        );

    if(defaultRarity?.path){

        drawRarity(defaultRarity.path);

    }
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

        rarityObject = img;

        canvas.add(rarityObject);

        sortLayers();

        rarityObject.bringToFront();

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
                object.layerType === "rarity"
        );

    rarityObjects.forEach(object => {

        canvas.remove(object);

    });

    rarityObject = null;

    canvas.requestRenderAll();
}
