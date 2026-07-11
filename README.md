# API 600 câu hỏi sát hạch lái xe (bộ đề Bộ Công an, áp dụng từ 01/6/2025)

Dữ liệu + API phục vụ game mobile Unity (client gọi bằng `UnityWebRequest`).

**🌐 Đang chạy tại: https://600cauhoi.vercel.app** (Vercel free, tự deploy lại bằng `vercel --prod`)
**📦 Source code: https://github.com/hdung25/600cauhoi**

## Dữ liệu (`data/`)

- `data/questions.json` — đủ **600 câu**, mã hóa UTF-8, đáp án đã đối chiếu với **PDF chính thức của Cục CSGT** (đã sửa 8 câu sai so với nguồn gốc: 44, 127, 128, 129, 228, 368, 369, 459).
- `data/images/` — **318 ảnh** (PNG) cho các câu có hình: `cau{số câu}.png`.
- **60 câu điểm liệt** (`critical: true`) — khớp quy định chính thức, sai 1 câu này là trượt.
- 6 chủ đề (`topicId` 1–6) tương ứng 6 chương của bộ đề:
  | topicId | Chương | Số câu |
  |---|---|---|
  | 1 | Quy định chung và quy tắc giao thông | 180 |
  | 2 | Văn hóa giao thông, đạo đức, PCCC cứu nạn | 25 |
  | 3 | Kỹ thuật lái xe | 58 |
  | 4 | Cấu tạo và sửa chữa | 37 |
  | 5 | Báo hiệu đường bộ | 185 |
  | 6 | Sa hình và xử lý tình huống giao thông | 115 |

### Cấu trúc 1 câu hỏi

```json
{
  "id": 305,
  "topicId": 5,
  "topicName": "Chương 5 - Báo hiệu đường bộ",
  "question": "Biển nào cấm xe ô tô tải?",
  "options": [
    { "n": 1, "text": "Cả ba biển." },
    { "n": 2, "text": "Biển 2 và biển 3." }
  ],
  "answer": 4,
  "critical": false,
  "image": "images/cau305.png",   // null nếu câu không có hình
  "hint": null
}
```

## Chạy server

```bash
node server.js        # http://localhost:3000 — không cần npm install
```

| Endpoint | Mô tả |
|---|---|
| `GET /api/questions` | Tất cả câu hỏi. Lọc: `?topic=1..6`, `?critical=true`, phân trang `?offset=&limit=` |
| `GET /api/questions/{id}` | 1 câu theo số thứ tự (1–600) |
| `GET /api/topics` | Danh sách 6 chương + số câu |
| `GET /api/exam?count=25` | Random 1 đề thi, luôn chứa đúng 1 câu điểm liệt |
| `GET /images/cau305.png` | Ảnh của câu hỏi |

Tất cả response có `Access-Control-Allow-Origin: *`.

## Gọi từ Unity (UnityWebRequest)

```csharp
IEnumerator LoadQuestion(int id) {
    using var req = UnityWebRequest.Get($"{BASE_URL}/api/questions/{id}");
    yield return req.SendWebRequest();
    if (req.result == UnityWebRequest.Result.Success) {
        var q = JsonUtility.FromJson<Question>(req.downloadHandler.text);
        if (!string.IsNullOrEmpty(q.image)) {
            using var imgReq = UnityWebRequestTexture.GetTexture($"{BASE_URL}/{q.image}");
            yield return imgReq.SendWebRequest();
            var tex = DownloadHandlerTexture.GetContent(imgReq);
        }
    }
}
```

Lưu ý cho JsonUtility: field `image` có thể `null` — nên dùng Newtonsoft Json.NET
(`com.unity.nuget.newtonsoft-json`) sẽ an toàn hơn.

## Gợi ý hosting

- **GitHub Pages / CDN tĩnh**: vì dữ liệu bất biến, có thể bỏ server — đẩy thẳng `data/` lên GitHub Pages, Unity gọi trực tiếp file JSON + ảnh qua URL raw. Miễn phí, không cần bảo trì.
- **VPS/Render/Fly.io**: chạy `node server.js` nếu muốn có endpoint `/api/exam` random phía server.

## Nguồn dữ liệu & độ tin cậy

1. Câu hỏi + ảnh: repo [Huynh-Tan-Anh/-thi-GPLX---flutter-dart](https://github.com/Huynh-Tan-Anh/-thi-GPLX---flutter-dart) (SQLite, đủ 600 câu + 318 ảnh).
2. Đối chiếu chéo: [MinhMVP/GPLX-600](https://github.com/MinhMVP/GPLX-600) và [kienmai160598/On-thi-GPLX](https://github.com/kienmai160598/On-thi-GPLX).
3. **Chuẩn cuối cùng**: PDF chính thức "Bộ 600 câu hỏi dùng cho sát hạch lái xe cơ giới đường bộ" — Cục CSGT, Bộ Công an ([bản mirror cổng TT tỉnh Tuyên Quang](https://khodulieu.sohoa.tuyenquang.gov.vn/congthongtin/media/edb12a6ad8ecfde537ec02cbb7e2a1b1.pdf)). Toàn bộ 600 đáp án trong `questions.json` đã được so khớp tự động với đáp án gạch chân trong PDF này.
