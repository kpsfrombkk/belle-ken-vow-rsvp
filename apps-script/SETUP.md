# เชื่อมเว็บ RSVP กับ Google Sheet "BK VOW Guest RSVP"

เว็บส่งคำตอบไปที่ Google Apps Script ซึ่งเขียนลงชีตให้ทีละแถว ใช้เวลาประมาณ 5 นาที

## ขั้นตอน
1. เปิดชีต **BK VOW Guest RSVP** → เมนู **Extensions → Apps Script**
2. ลบโค้ดเดิมในไฟล์ `Code.gs` แล้ววางโค้ดจากไฟล์ `Code.gs` ในโฟลเดอร์นี้แทน → กด **Save**
3. เลือกฟังก์ชัน `setup` แล้วกด **Run** ครั้งแรก Google จะขออนุญาต (Review permissions → เลือกบัญชี → Advanced → Go to project → Allow) ขั้นนี้จะสร้างแท็บ **RSVP** พร้อมหัวตารางให้
4. **Deploy → New deployment** → ไอคอนเฟือง เลือก **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   กด **Deploy** แล้วคัดลอก URL ที่ลงท้ายด้วย `/exec`
5. ในไฟล์ `ken-belle-rsvp.html` หา `rsvpEndpoint: ''` ใส่ URL นั้นลงไป (หรือส่ง URL ให้ Claude ใส่ให้)
6. ทดสอบ: เปิดเว็บ กรอกคำตอบ แล้วดูว่ามีแถวใหม่ในแท็บ RSVP

ถ้าแก้โค้ด Apps Script ภายหลัง ต้อง **Deploy → Manage deployments → Edit → New version** ไม่งั้นเว็บยังใช้โค้ดเดิม

## คอลัมน์ในแท็บ RSVP
Submitted at · Submission ID · Guest code · Attending · Adults · Plus one · Children · Total party · Guest 1 · Guest 2 (plus one) · Dietary · Phone · LINE ID · Note

- แขกกด "แก้ไขคำตอบ" แล้วส่งใหม่ ระบบจะ **อัปเดตแถวเดิม** (ใช้ Submission ID เดียวกัน) ไม่เพิ่มแถวซ้ำ
- เบอร์โทรเก็บเป็นข้อความ เลข 0 ตัวหน้าไม่หาย และข้อความที่ขึ้นต้นด้วย `=` จะไม่ถูกอ่านเป็นสูตร

## (ไม่บังคับ) ลิงก์เชิญเฉพาะบุคคล
สร้างแท็บชื่อ **Guests** คอลัมน์ A = code, B = ชื่อที่ใช้ทักทาย, C = ผู้ใหญ่สูงสุด (1 = ไม่มี Plus 1, 2 = มี Plus 1)
แล้วส่งลิงก์ `https://โดเมนของเว็บ/?code=รหัสของแขก` เว็บจะทักชื่อแขก และซ่อนตัวเลือก Plus 1 ให้แขกที่มีค่า 1

## ข้อควรรู้
- URL `/exec` อยู่ในไฟล์ HTML ใครเปิดดูโค้ดก็เห็น และส่งข้อมูลเข้าได้ ถ้าห่วงสแปม ให้ตรวจแท็บ RSVP เป็นระยะ หรือบอก Claude ให้เพิ่มรหัสผ่านลับ
- Apps Script รองรับการส่งพร้อมกันได้ แต่ถ้าแขกจำนวนมากกดพร้อมกันเป็นร้อย บางคนอาจรอ 2–5 วินาที เว็บรอสูงสุด 20 วินาทีแล้วแจ้งให้ลองใหม่
