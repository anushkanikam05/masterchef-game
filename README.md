# 🍳 1-Minute MasterChef: Chaos Kitchen

A fast-paced drag-and-drop cooking game where you have **60 seconds** to create dishes!

---

## 🚀 How to Run

### Option 1 — VS Code Live Server (Recommended)
1. Open the `masterchef-game` folder in VS Code
2. Install the **Live Server** extension (by Ritwick Dey)
3. Right-click `index.html` → **"Open with Live Server"**
4. Game opens in your browser at `http://127.0.0.1:5500`

### Option 2 — Direct browser
1. Double-click `index.html` to open in any browser
2. Works without a server (pure HTML/CSS/JS, no dependencies)

---

## 🎮 How to Play

1. Click **Start Cooking**
2. **Drag** ingredients from the tray into stations:
   - 🍳 **Pan** — stovetop cooking
   - 🔥 **Oven** — baking
   - 🌀 **Blender** — blending
3. Click the **Cook / Bake / Blend** button when you have 2+ ingredients
4. At **30 seconds**, a mystery ingredient appears for a bonus!
5. Score as many points as possible before time runs out

---

## 🍕 Recipes

| Ingredients               | Station  | Dish      | Points |
|---------------------------|----------|-----------|--------|
| bread + cheese + tomato   | Oven     | Pizza     | 20     |
| banana + milk             | Blender  | Smoothie  | 18     |
| milk + sugar              | Pan      | Dessert   | 15     |
| egg + flour + milk        | Pan      | Pancakes  | 22     |
| egg + flour + sugar       | Oven     | Cake      | 25     |
| chicken + onion + rice    | Oven     | Biryani   | 30     |
| apple + honey             | Blender  | Juice     | 14     |
| butter + sugar            | Pan      | Caramel   | 16     |
| lemon + sugar             | Blender  | Lemonade  | 12     |

---

## 🏆 Scoring

- ✅ Correct combo → recipe points
- ⭐ Mystery ingredient used → +5 bonus
- ⏱️ Time remaining at end → +1 per second left
- ❌ Wrong combo → -5 points (never goes below 0)

---

## 📂 File Structure

```
masterchef-game/
  ├── index.html    — game HTML & layout
  ├── style.css     — all styles (light/peaceful theme)
  ├── script.js     — all game logic
  └── README.md     — this file
```

---

## 🤖 AI Judges

- **Gordon Ramsay 😡** — brutally honest
- **Sanjeev Kapoor 😊** — warm and encouraging
- **Ranveer Brar 🎭** — philosophical and poetic

---

## 📱 Mobile Support

Full touch drag-and-drop support. Works on phones and tablets.
