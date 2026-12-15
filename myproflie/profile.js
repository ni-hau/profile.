tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'Prompt', 'sans-serif'],
                    }
                }
            }
        }

// เริ่มต้นไอคอน Lucide
        lucide.createIcons();

        // ข้อมูลโปรไฟล์
        const profileData = {
            name: "JI (จิ)",
            bio: "หลงใหลในการออกกำลังกาย การแข่งขันกีฬา และโลกของเกม",
            age: 17,
            height: 163,
            weight: 50,
            sport: "บอลเล่, แบดมินตัน",
            game: "Roblox, Valorant, Minecraft"
        };

        // ฟังก์ชันคำนวณ BMI แบบคลีนๆ
        function calculateBMI(weight, heightCm) {
            const h = Number(heightCm) / 100;
            const w = Number(weight);
            if (!h || !w) return { bmi: "-", label: "-" };
            const bmi = (w / (h * h)).toFixed(1);
            let label = "สมส่วน";
            if (bmi < 18.5) label = "น้ำหนักน้อย";
            else if (bmi >= 23 && bmi < 25) label = "ท้วม";
            else if (bmi >= 25) label = "น้ำหนักเกิน";
            return { bmi, label };
        }

        // อัปเดตการแสดงผลบนหน้าจอ
        function renderProfile() {
            document.getElementById('display-name').textContent = profileData.name;
            document.getElementById('display-card-name').textContent = profileData.name;
            document.getElementById('display-bio').textContent = profileData.bio;
            document.getElementById('display-age').textContent = profileData.age;
            document.getElementById('display-height').textContent = profileData.height;
            document.getElementById('display-weight').textContent = profileData.weight;
            document.getElementById('display-sport').textContent = profileData.sport;
            document.getElementById('display-game').textContent = profileData.game;

            const bmiInfo = calculateBMI(profileData.weight, profileData.height);
            document.getElementById('display-bmi').textContent = bmiInfo.label;
            document.getElementById('display-bmi-val').textContent = `BMI ${bmiInfo.bmi}`;
        }

        window.addEventListener('DOMContentLoaded', renderProfile);
