let grasses = []; // 儲存水草物件的陣列
let bubbles = []; // 儲存氣泡物件的陣列
let fishes = [];  // 儲存小魚物件的陣列
let fallingDots = []; // 儲存落下圓點的陣列

function setup() {
  let c = createCanvas(windowWidth, windowHeight);
  c.style('pointer-events', 'none'); // 讓滑鼠事件穿透 Canvas，使背景網頁可操作
  c.style('position', 'fixed');      // 固定 Canvas 位置，避免隨網頁捲動
  c.style('top', '0');
  c.style('left', '0');
  
  // 隨機產生 20 根水草
  for (let i = 0; i < 50; i++) {
    grasses.push({
      x: random(width),                    // 隨機 X 位置
      h: random(height * 0.3, height * 0.7), // 隨機高度 (30% ~ 70% 視窗高)
      offset: random(1000)                 // 隨機 Noise 偏移，讓搖晃不同步
    });
  }

  // 隨機產生 30 個氣泡
  for (let i = 0; i < 30; i++) {
    bubbles.push({
      x: random(width),
      y: random(height),
      size: random(5, 15),
      speed: random(1, 3)
    });
  }

  // 隨機產生 15 條小魚
  for (let i = 0; i < 30; i++) {
    fishes.push({
      x: random(width),
      y: random(height),
      size: random(20, 35), // 小魚大小
      speed: random(1, 2.5), // 游動速度
      color: color(random(200, 255), random(100, 200), 50), // 隨機橘黃色系
      noiseOffset: random(1000) // 隨機 Noise 偏移，控制游動方向
    });
  }

  // 建立右上角按鈕
  let btn = createButton('🥫');
  btn.style('position', 'absolute');
  btn.style('top', '20px');
  btn.style('right', '20px');
  btn.style('z-index', '100'); // 確保按鈕在最上層，且可被點擊
  btn.style('background-color', '#8338ec');
  btn.style('border', 'none');
  btn.style('border-radius', '50%');
  btn.style('width', '60px');
  btn.style('height', '60px');
  btn.style('font-size', '30px');
  btn.style('cursor', 'pointer');
  btn.mousePressed(() => {
    for (let i = 0; i < 10; i++) {
      fallingDots.push({ x: width / 2 + random(-20, 20), y: height / 2 + random(-20, 20), speed: random(2, 5) });
    }
  });
}

function draw() {
  clear(); // 清除畫布背景，使其透明，讓底下的 iframe 顯示出來

  // 繪製氣泡 (在水草之前繪製，作為背景)
  fill(255, 100); // 半透明白色
  noStroke();
  for (let b of bubbles) {
    circle(b.x, b.y, b.size);
    b.y -= b.speed; // 往上浮
    b.x += sin(b.y * 0.05 + frameCount * 0.05) * 0.5; // 左右輕微搖晃
    if (b.y < -b.size) { // 超出上方畫面則重置到底部
      b.y = height + b.size;
      b.x = random(width);
    }
  }

  // 繪製小魚 (在水草後面)
  for (let f of fishes) {
    let vx, vy;
    let closestDot = null;
    let minDist = Infinity;

    // 尋找最近的食物
    for (let dot of fallingDots) {
      let d = dist(f.x, f.y, dot.x, dot.y);
      if (d < minDist) {
        minDist = d;
        closestDot = dot;
      }
    }

    if (closestDot) {
      // 發現食物，加速衝過去
      let angle = atan2(closestDot.y - f.y, closestDot.x - f.x);
      vx = cos(angle) * (f.speed + 3);
      vy = sin(angle) * (f.speed + 3);

      // 吃到食物，移除圓點
      if (minDist < 15) {
        let index = fallingDots.indexOf(closestDot);
        if (index > -1) fallingDots.splice(index, 1);
      }
    } else {
      // 沒食物時，正常游動 (利用 noise 產生自然轉向)
      let angle = noise(f.noiseOffset + frameCount * 0.005) * TWO_PI * 2;
      vx = cos(angle) * f.speed;
      vy = sin(angle) * f.speed;
    }

    // 滑鼠互動：靠近時加速逃跑
    let d = dist(mouseX, mouseY, f.x, f.y);
    if (d < 150) { // 當滑鼠距離小於 150 時
      let escapeSpeed = map(d, 0, 150, 10, 0); // 距離越近，逃跑速度越快
      let escAngle = atan2(f.y - mouseY, f.x - mouseX); // 計算背離滑鼠的角度
      vx += cos(escAngle) * escapeSpeed;
      vy += sin(escAngle) * escapeSpeed;
    }

    f.x += vx;
    f.y += vy;

    // 邊界檢查 (超出畫面則從對側出現)
    if (f.x < -50) f.x = width + 50;
    if (f.x > width + 50) f.x = -50;
    if (f.y < -50) f.y = height + 50;
    if (f.y > height + 50) f.y = -50;

    push();
    translate(f.x, f.y);
    rotate(atan2(vy, vx) + PI); // 旋轉魚身以面對游動方向
    fill(f.color);
    noStroke();
    // 魚身
    ellipse(0, 0, f.size, f.size * 0.6);
    // 魚尾
    triangle(f.size * 0.2, 0, f.size * 0.7, -f.size * 0.2, f.size * 0.7, f.size * 0.2);
    // 眼睛
    fill(0);
    circle(-f.size * 0.2, -f.size * 0.1, f.size * 0.1);
    pop();
  }

  fill(56, 102, 65); // 深綠色水草
  noStroke();

  let time = frameCount * 0.01; // 時間變數，控制搖晃速度
  let segments = 60; // 頂點分段數量

  // 使用迴圈遍歷每一根水草並繪製
  for (let g of grasses) {
    let startX = g.x;
    let startY = height;
    let weedHeight = g.h;

    beginShape();

    // 繪製左側邊緣（從底部往上長）
    for (let i = 0; i <= segments; i++) {
      let p = i / segments; // 進度 0 (底) ~ 1 (頂)
      let y = lerp(startY, startY - weedHeight, p);
      
      // 加入 g.offset 讓每根水草的搖晃相位不同
      let n = noise(p * 3 + time + g.offset);
      
      // 擺動幅度
      let sway = map(n, 0, 1, -80, 80) * p;
      
      // 粗細變化
      let radius = map(p, 0, 1, 20, 0);

      vertex(startX + sway - radius, y);
    }

    // 繪製右側邊緣（從頂端往下回到底部）
    for (let i = segments; i >= 0; i--) {
      let p = i / segments;
      let y = lerp(startY, startY - weedHeight, p);
      let n = noise(p * 3 + time + g.offset);
      let sway = map(n, 0, 1, -80, 80) * p;
      let radius = map(p, 0, 1, 20, 0);

      vertex(startX + sway + radius, y);
    }

    endShape(CLOSE);
  }

  // 繪製落下的小圓點
  fill('#800e13'); // 深紅色圓點
  for (let i = fallingDots.length - 1; i >= 0; i--) {
    let d = fallingDots[i];
    circle(d.x, d.y, 10);
    d.y += d.speed; // 慢慢落下
    if (d.y > height) {
      fallingDots.splice(i, 1); // 超出底部後移除
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}