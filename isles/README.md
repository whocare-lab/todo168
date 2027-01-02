# 光之群島 https://todo168.org/isles/

一張可以走進去的海圖。光之驛在中央，六座島各有一座館。島只負責「看見、選擇、出發」，作品仍住在各自的網址。

| 島 | 代號 | 交通 | 抵達後 |
|---|---|---|---|
| 九份〈枕著光飛翔〉 | jiufen | 火車 | /light/ |
| 龜山島〈深海有光〉 | guishan | 船 | /deep/ |
| 新竹〈微光之城〉 | hsinchu | 火車 | /city/ |
| 澎湖〈浪花放映所〉 | penghu | 飛機 | animation-lab `works/cinema/`（在群島內打開） |
| 蘭嶼〈會長大的圖書館〉 | books | 船 | animation-lab `works/book-shelf/`（在群島內打開） |
| 第六座島〈坎托嶼〉 | canto | 熱氣球 | /canto/ |

直達：`/isles/#代號`。

## 檔案

- `js/text.js`：所有文字（中英）、島的位置、網址、交通工具
- `js/world.js`：海、天空、地形、建築（`BUILD`）、航線（`RT`）、火車船飛機
- `js/main.js`：標籤、選島、出發動畫、返回
- `js/glow.js`：光暈。`three` 共用 `../light/lib/three.module.min.js`；音樂共用 `../home/song-fly.mp3`

## 加一座島

1. `text.js` 的 `ISLES` 加一筆：`id`、`by`（train／ship／plane／balloon）、`url`、`at:[x,z]`、`r`（半徑）、`zh`／`en` 各有 `p` 地名、`t` 館名、`d` 一句說明。外部作品加 `inside:1`。
2. `world.js` 的 `BUILD` 加同名函式畫建築；`RT` 加同名航線，起點是中央車站。
3. `main.js` 的 `top` 加同名標籤高度。
4. 島與島中心至少相隔 24，手機直式總覽才不會疊字。x 請留在 -26 到 40 之間。
5. 改完把 `index.html`、`main.js` 裡的 `?v=` 一起加 1，不然舊訪客會看到舊檔。

`BUILD.next` 是鷹架造型，留給下一座興建中的島；`url` 留空時按鈕顯示「興建中」。

## 規矩

- 建築語言自創，不重製任何既有建築、角色或品牌。
- 文案不寫「工具箱、娛樂、學習館」，展名不加「石頭哥」。
- 三角形總數目前約 7 萬，請留在 12 萬以內。
- 上線前測：手機 390×664、電腦 1440×810、英文版、每座島出發到抵達、外部作品返回、直達網址。
