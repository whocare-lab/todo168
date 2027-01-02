# 微光之城 https://todo168.org/city/

五件半導體作品的城，由光之驛或光之群島的新竹進站。作品本體在 whocare-lab/animation-lab 的 `works/`，這裡只有城與說明。

直達：`/city/#asic`、`#packaging`、`#ai-asic`、`#silicon-photonics`、`#hbm`。九份的舊直達網址會自動轉來（設定在 `light/js/data.js` 的 `MOVED`）。

## 加一棟樓

1. `js/text.js` 的 `WORKS` 加一筆（中英標題、說明、網址）。
2. 樓房：先寫 `kind`（`panel` 面板扇出、`bond` 上下接合、`optic` 光學模組、`tiles` 多顆小晶片），就會有一座通用的樓。想要專屬造型，再到 `js/city.js` 的 `BUILD` 加同名函式。
3. 螢幕畫面放 `light/vid/<代號>.mp4` 與 `light/art/<代號>.webp`。
4. 作品頁 `</body>` 前要有「嵌在展覽裡時，外部連結改開新分頁」那段程式。

滿 8 棟後先不要再往右加，改開第二條街（新資料夾或新島），手機才跑得動。

內容提到台積電時，保留「不是投資建議」。
