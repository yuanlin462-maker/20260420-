let leaves = [];
let fallingLeaves = [];
let apples = [];
let grass = [];
let clouds = []; // 新增雲朵陣列
let flowers = [];
let stones = [];
let ferns = [];
let birds = [];
let myIframe;
let closeBtn;
let nightBtn;
let isNight = false;
let appleData = [
  { week: "第一週", url: "https://yuanlin462-maker.github.io/20260323/" },
  { week: "第二週", url: "https://yuanlin462-maker.github.io/20260330-2/" }
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // 初始化 iframe
  myIframe = createElement('iframe');
  
  // 初始化關閉按鈕
  closeBtn = createButton('×');
  closeBtn.style('background', '#5d4037');
  closeBtn.style('color', 'white');
  closeBtn.style('border', 'none');
  closeBtn.style('cursor', 'pointer');
  closeBtn.style('font-size', '20px');
  closeBtn.style('border-radius', '0 10px 0 10px'); // 讓右上角圓角契合 iframe
  closeBtn.mousePressed(() => {
    myIframe.hide();
    closeBtn.hide();
  });
  closeBtn.hide();

  // 初始化黑夜切換按鈕
  nightBtn = createButton('🌙');
  nightBtn.style('background', 'none');
  nightBtn.style('border', 'none');
  nightBtn.style('font-size', '30px');
  nightBtn.style('cursor', 'pointer');
  nightBtn.mousePressed(() => {
    isNight = !isNight;
    nightBtn.html(isNight ? '☀️' : '🌙');
  });

  updateIframeLayout();
  myIframe.style('background', 'white');
  myIframe.hide(); // 預設隱藏，點擊蘋果後顯示

  // 產生背景動態樹葉
  for (let i = 0; i < 1200; i++) {
    leaves.push(new Leaf());
  }

  // 產生代表作業的蘋果
  let attempts = 0;
  while (apples.length < appleData.length && attempts < 500) {
    let angle = random(TWO_PI);
    let n = noise(cos(angle) + 1, sin(angle) + 1);
    let r = sqrt(random()) * (0.18 + n * 0.1);
    let relX = 0.5 + cos(angle) * r;
    let relY = 0.45 + sin(angle) * r;

    // 檢查是否與現有蘋果重疊
    let tooClose = false;
    for (let other of apples) {
      if (dist(relX * width, relY * height, other.relX * width, other.relY * height) < 100) {
        tooClose = true;
        break;
      }
    }
    if (!tooClose) {
      let appleCol = (apples.length === 0) ? color(220, 20, 60) : color(150, 230, 50); // 第一顆紅，第二顆青綠
      apples.push(new Apple(relX, relY, appleData[apples.length].week, appleData[apples.length].url, appleCol));
    }
    attempts++;
  }

  // 產生覆蓋整個視窗底部的草叢與花朵
  let grassCount = 600; // 增加數量以鋪滿底部
  for (let i = 0; i < grassCount; i++) {
    let relX = random(0, 1); // 隨機分佈在整個寬度
    grass.push(new GrassBlade(relX));
  }
  let flowerCount = 30; // 增加花朵數量
  for (let i = 0; i < flowerCount; i++) {
    let relX = random(0, 1); // 花朵也散佈在整個寬度
    flowers.push(new Flower(relX));
  }
  // 產生小石頭
  for (let i = 0; i < 15; i++) {
    stones.push(new Stone(random(0, 1)));
  }
  // 產生不同種類的植物 (例如：蕨類)
  for (let i = 0; i < 12; i++) {
    ferns.push(new Fern(random(0, 1)));
  }
  // 產生雲朵
  for (let i = 0; i < 6; i++) { // 產生6朵雲
    clouds.push(new Cloud(random(width), random(height * 0.1, height * 0.4), random(60, 150), random(0.3, 1.2)));
  }


  // 初始化兩隻燕子
  for (let i = 0; i < 2; i++) {
    birds.push(new Swallow(i * 150)); // 給予不同的起始位置偏移
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateIframeLayout();
}

function updateIframeLayout() {
  let iframeW = min(windowWidth * 0.8, 600);
  let iframeH = min(windowHeight * 0.5, 400);
  let iframeX = width / 2 - iframeW / 2;
  let iframeY = 40;
  
  myIframe.position(iframeX, iframeY);
  myIframe.size(iframeW, iframeH);
  myIframe.style('border', '4px solid #5d4037');
  myIframe.style('border-radius', '10px');
  myIframe.style('box-shadow', '0 4px 15px rgba(0,0,0,0.3)');

  // 將關閉按鈕定位在 iframe 的右上角內部
  closeBtn.position(iframeX + iframeW - 34, iframeY + 4);
  closeBtn.size(30, 30);

  // 將黑夜按鈕定位在螢幕右下角
  nightBtn.position(windowWidth - 70, windowHeight - 70);
}

function draw() {
  if (isNight) {
    background(15, 20, 45); // 深藍色黑夜
    // 繪製月亮
    noStroke();
    fill(255, 255, 200);
    ellipse(width - 80, 80, 50, 50);
    fill(15, 20, 45); // 遮罩形成彎月
    ellipse(width - 65, 80, 45, 45);
  } else {
    background(200, 230, 255); // 白天背景
  }

  // 繪製雲朵
  for (let cloud of clouds) {
    cloud.update();
    cloud.display();
  }

  // 繪製樹幹 (優化層次感與紋路)
  let trunkW = 50;
  let trunkH = height * 0.4;
  let trunkX = width / 2;
  let trunkY = height * 0.6;
  let trunkBaseCol = isNight ? color(40, 30, 25) : color(93, 64, 55);
  let trunkShadowCol = isNight ? color(20, 15, 10, 150) : color(60, 40, 35, 100);
  let detailCol = isNight ? color(30, 20, 15, 120) : color(50, 30, 20, 80);

  push();
  // 基礎樹幹色
  noStroke();
  fill(trunkBaseCol); 
  rect(trunkX - trunkW / 2, trunkY, trunkW, trunkH);

  // 繪製左側陰影
  fill(trunkShadowCol);
  rect(trunkX - trunkW / 2, trunkY, trunkW * 0.4, trunkH);

  stroke(detailCol);
  strokeWeight(1.5);
  noFill();
  for (let i = -trunkW / 2 + 5; i < trunkW / 2; i += 10) {
    beginShape();
    for (let stepY = 0; stepY <= trunkH; stepY += 20) {
      let xOffset = noise(i, stepY * 0.05) * 8 - 4;
      vertex(trunkX + i + xOffset, trunkY + stepY);
    }
    endShape();
  }

  // 繪製一些樹結 (Knots)
  fill(detailCol);
  noStroke();
  ellipse(trunkX + 5, trunkY + trunkH * 0.2, 8, 12);
  ellipse(trunkX - 10, trunkY + trunkH * 0.6, 6, 10);
  pop();

  // 依序繪製地面元素：石頭 -> 草 -> 蕨類 -> 花，建立層次感
  for (let s of stones) s.display();
  for (let g of grass) g.display();
  for (let fe of ferns) fe.display();
  for (let f of flowers) f.display();

  // 繪製樹葉 (動態擺動)
  for (let leaf of leaves) {
    leaf.update();
    leaf.display();
  }

  // 處理落葉效果
  if (frameCount % 40 === 0) { // 每隔一段時間產生一片落葉
    fallingLeaves.push(new FallingLeaf());
  }
  for (let i = fallingLeaves.length - 1; i >= 0; i--) {
    fallingLeaves[i].update();
    fallingLeaves[i].display();
    if (fallingLeaves[i].isOffScreen()) {
      fallingLeaves.splice(i, 1);
    }
  }

  // 更新與繪製燕子
  for (let bird of birds) {
    bird.update();
    bird.display();
  }

  for (let apple of apples) {
    apple.display();
  }

  // 提示文字
  fill(isNight ? 200 : 50);
  textSize(16);
  textAlign(CENTER);
  text("點擊蘋果查看各週作品", width / 2, height - 20);
}

class GrassBlade {
  constructor(relX) {
    this.relX = relX;
    this.h = random(25, 50); // 將草的高度從 (12, 28) 提高到 (25, 50)
    this.tilt = random(-3, 3);
    this.off = random(TWO_PI);
    this.color = color(random(40, 80), random(120, 180), random(40, 70));
  }
  display() {
    let px = this.relX * width;
    let py = height;
    stroke(this.color);
    strokeWeight(2);
    let sway = sin(frameCount * 0.05 + this.off) * 4;
    line(px, py, px + this.tilt + sway, py - this.h);
  }
}

class Flower {
  constructor(relX) {
    this.relX = relX;
    this.h = random(15, 35); // 新增花朵的高度屬性
    this.size = random(6, 10);
    this.petalCol = color(random(200, 255), random(100, 200), random(150, 255));
    this.stemCol = color(40, 120, 40); // 花莖的綠色
    this.off = random(TWO_PI); // 用於隨機化擺動的起點
  }
  display() {
    let px = this.relX * width;
    let py = height;
    let sway = sin(frameCount * 0.05 + this.off) * 3; // 計算風吹擺動量

    // 繪製花莖
    stroke(this.stemCol);
    strokeWeight(1.5);
    line(px, py, px + sway, py - this.h);

    push();
    // 將花頭定位在花莖的頂端
    translate(px + sway, py - this.h);
    noStroke();
    
    // 繪製花瓣
    fill(this.petalCol);
    for (let i = 0; i < 5; i++) {
      ellipse(0, -this.size * 0.4, this.size, this.size * 0.8);
      rotate(TWO_PI / 5);
    }
    
    // 繪製花蕊
    fill(255, 220, 0);
    ellipse(0, 0, this.size * 0.6);
    pop();
  }
}
function mousePressed() {
  for (let apple of apples) {
    if (apple.isClicked(mouseX, mouseY)) {
      myIframe.attribute('src', apple.url);
      myIframe.show();
      closeBtn.show();
    }
  }
}

class Leaf {
  constructor() {
    // 利用 Perlin Noise 產生不規則的雲朵狀輪廓
    let angle = random(TWO_PI);
    
    // noise 參數使用 cos/sin 可以確保 0~360 度連續且循環
    let n = noise(cos(angle) + 1, sin(angle) + 1);
    let maxRadius = 0.22 + n * 0.12; // 增加基礎半徑，減少雜訊幅度，使形狀更合攏
    let r = sqrt(random()) * maxRadius;
    
    this.relX = 0.5 + cos(angle) * r;
    this.relY = 0.45 + sin(angle) * r;

    this.offset = random(TWO_PI);
    this.size = random(35, 70); // 進一步增大葉片尺寸以減少空隙
    this.angle = random(TWO_PI); // 隨機初始旋轉角度
    
    // 產生深淺不一的綠色
    let leafG = random(100, 220);
    let leafR = random(20, leafG * 0.5);
    let leafB = random(20, 60);
    this.color = color(leafR, leafG, leafB, 230);

    // 新增互動位移屬性
    this.interactX = 0;
    this.interactY = 0;
    this.update(); // 初始計算位置
  }
  update() {
    // 計算與滑鼠的距離
    let d = dist(mouseX, mouseY, this.x, this.y);
    let targetInteractX = 0;
    let targetInteractY = 0;

    // 當滑鼠距離小於 100 像素時，產生避開的效果
    if (d < 100) {
      let angle = atan2(this.y - mouseY, this.x - mouseX);
      let pushForce = map(d, 0, 100, 40, 0); // 越近推得越遠
      targetInteractX = cos(angle) * pushForce;
      targetInteractY = sin(angle) * pushForce;
    }

    // 使用 lerp 讓位移變化更平滑（產生晃動回彈感）
    this.interactX = lerp(this.interactX, targetInteractX, 0.1);
    this.interactY = lerp(this.interactY, targetInteractY, 0.1);

    // 結合原始擺動與互動位移
    this.x = (this.relX * width) + sin(frameCount * 0.02 + this.offset) * 10 + this.interactX;
    this.y = (this.relY * height) + cos(frameCount * 0.01 + this.offset) * 5 + this.interactY;
  }
  display() {
    push();
    translate(this.x, this.y);
    // 結合初始隨機角度與微小的動態搖擺
    rotate(this.angle + sin(frameCount * 0.02 + this.offset) * 0.1);
    
    fill(this.color);
    noStroke();
    
    // 繪製上下尖尖、中間圓弧的葉片形狀
    beginShape();
    // 上頂點
    vertex(0, -this.size / 2); 
    // 右側弧線 (控制點1, 控制點2, 終點)
    bezierVertex(this.size * 0.3, -this.size * 0.2, this.size * 0.3, this.size * 0.2, 0, this.size / 2);
    // 下頂點在上面 bezierVertex 的終點已達成 (0, size/2)
    // 左側弧線
    bezierVertex(-this.size * 0.3, this.size * 0.2, -this.size * 0.3, -this.size * 0.2, 0, -this.size / 2);
    endShape(CLOSE);
    
    pop();
  }
}

class Apple {
  constructor(relX, relY, label, url, col) {
    this.relX = relX;
    this.relY = relY;
    this.label = label;
    this.url = url;
    this.col = col;
    this.r = 40; // 增加半徑，讓點擊更容易
  }
  display() {
    let px = this.relX * width;
    let py = this.relY * height;
    
    push();
    translate(px, py);
    // 繪製果梗
    stroke(60, 40, 20);
    strokeWeight(3);
    line(0, -this.r, 5, -this.r - 8);
    
    // 繪製蘋果身
    noStroke();
    fill(this.col);
    ellipse(0, 0, this.r * 2, this.r * 1.9);
    
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(14); // 稍微加大字體
    text(this.label, 0, 2);
    pop();
  }
  isClicked(mx, my) {
    return dist(mx, my, this.relX * width, this.relY * height) < this.r;
  }
}

class Swallow {
  constructor(xOffset) {
    this.x = xOffset;
    this.isResting = false;
    this.restTimer = 0;
    this.restX = 0;
    this.restY = 0;
    this.headAngle = 0;
    this.callText = "";
    this.callTimer = 0;
    this.ySeed = random(1000); // 讓每隻鳥的飛行路徑有微小差異
  }

  update() {
    if (isNight) {
      if (!this.isResting) {
        // 黑夜降臨時，燕子立刻尋找樹冠位置休息
        this.isResting = true;
        this.restX = width * 0.5 + random(-width * 0.1, width * 0.1);
        this.restY = height * 0.35 + random(60);
        this.callTimer = 0;
      }
      // 黑夜中的小動作：偶爾輕微轉頭或發出睡覺的文字
      if (random(1) < 0.02) this.headAngle = random(-PI / 12, PI / 12);
      if (this.callTimer <= 0 && random(1) < 0.005) {
        this.callText = "...zZ";
        this.callTimer = 120;
      }
      return; // 在黑夜模式下保持休息狀態，跳過下方的飛行與休息計時邏輯
    }

    if (!this.isResting) {
      // 飛行模式
      this.x = (this.x + 3) % (width + 200);
      let bx = this.x - 100;
      
      // 當燕子飛到樹冠區域時，機率性進入休息狀態
      if (bx > width * 0.4 && bx < width * 0.6 && random(1) < 0.005) {
        this.isResting = true;
        this.restTimer = int(random(120, 400)); // 休息一段時間
        this.restX = bx;
        this.restY = height * 0.35 + random(60);
        this.callTimer = 0;
      }
    } else {
      // 休息模式邏輯
      if (random(1) < 0.05) this.headAngle = random(-PI / 6, PI / 6);
      if (this.callTimer <= 0 && random(1) < 0.015) {
        this.callText = random(["啾！", "唧唧！", "Twit!", "Coo~"]);
        this.callTimer = 90;
      }
      this.restTimer--;
      if (this.restTimer <= 0) {
        this.isResting = false;
        this.headAngle = 0;
      }
    }
  }

  display() {
    let bx, by, flap;
    if (!this.isResting) {
      bx = this.x - 100;
      by = 120 + sin(frameCount * 0.04 + this.ySeed) * 30;
      flap = sin(frameCount * 0.15) * 15;
    } else {
      bx = this.restX;
      by = this.restY;
      flap = 2;
    }

    push();
    translate(bx, by);
    fill(45, 45, 50);
    noStroke();

    // 尾巴
    beginShape();
    vertex(-15, 0); vertex(-35, -12); vertex(-25, 0); vertex(-35, 12);
    endShape(CLOSE);

    // 翅膀
    beginShape();
    vertex(0, 0);
    bezierVertex(5, -15 + flap, 15, -25 + flap, 30, -5 + flap);
    vertex(0, 0);
    bezierVertex(5, 15 - flap, 15, 25 - flap, 30, 5 - flap);
    endShape();

    // 身體與旋轉的頭部
    ellipse(5, 0, 24, 12);
    push();
    translate(15, 0);
    rotate(this.headAngle);
    ellipse(0, 0, 12, 10);
    pop();

    if (this.isResting && this.callTimer > 0) {
      this.callTimer--;
      fill(50);
      textSize(14);
      textAlign(LEFT);
      text(this.callText, 25, -15);
    }
    pop();
  }
}

class FallingLeaf {
  constructor() {
    // 從樹冠範圍內隨機選取起點
    let angle = random(TWO_PI);
    let n = noise(cos(angle) + 1, sin(angle) + 1);
    let r = sqrt(random()) * (0.2 + n * 0.12);
    this.x = (0.5 + cos(angle) * r) * width;
    this.y = (0.45 + sin(angle) * r) * height;
    this.size = random(12, 22);
    this.speedY = random(1, 2.5);
    this.speedX = random(-1, 1);
    this.rot = random(TWO_PI);
    this.rotSpeed = random(-0.03, 0.03);
    this.color = color(random(40, 120), random(140, 200), random(40, 80), 180);
  }
  update() {
    this.y += this.speedY;
    this.x += sin(frameCount * 0.05 + this.rot) * 2 + this.speedX;
    this.rot += this.rotSpeed;
  }
  display() {
    push();
    translate(this.x, this.y);
    rotate(this.rot);
    fill(this.color);
    noStroke();
    ellipse(0, 0, this.size, this.size * 0.6);
    pop();
  }
  isOffScreen() { return this.y > height + 20; }
}

class Stone {
  constructor(relX) {
    this.relX = relX;
    this.size = random(10, 22);
    this.yOff = random(0, 6);
    this.col = color(random(110, 150));
    this.points = [];
    let sides = int(random(5, 8));
    for (let i = 0; i < sides; i++) {
      let angle = TWO_PI / sides * i;
      let r = this.size * random(0.4, 0.6);
      this.points.push({ x: cos(angle) * r, y: sin(angle) * r });
    }
  }
  display() {
    push();
    translate(this.relX * width, height - this.yOff);
    fill(this.col);
    noStroke();
    beginShape();
    for (let p of this.points) vertex(p.x, p.y);
    endShape(CLOSE);
    pop();
  }
}

class Fern {
  constructor(relX) {
    this.relX = relX;
    this.h = random(30, 50);
    this.col = color(random(20, 50), random(100, 140), random(30, 60));
    this.off = random(1000);
  }
  display() {
    let px = this.relX * width, py = height;
    let sway = sin(frameCount * 0.03 + this.off) * 6;
    stroke(this.col);
    strokeWeight(1.2);
    noFill();
    for (let i = -2; i <= 2; i++) {
      beginShape();
      vertex(px, py);
      bezierVertex(px + i * 4, py - this.h * 0.3, px + i * 15 + sway, py - this.h * 0.7, px + i * 8 + sway, py - this.h);
      endShape();
    }
  }
}

class Cloud {
  constructor(x, y, size, speed) {
    this.x = x;
    this.y = y;
    this.size = size; // 雲朵的整體大小
    this.speed = speed; // 雲朵移動速度
    this.parts = []; // 構成雲朵的小橢圓部分
    
    // 隨機生成構成雲朵的橢圓部分
    let numParts = int(random(4, 8));
    for (let i = 0; i < numParts; i++) {
      this.parts.push({
        offsetX: random(-this.size * 0.3, this.size * 0.3),
        offsetY: random(-this.size * 0.2, this.size * 0.2),
        partW: random(this.size * 0.4, this.size * 0.8),
        partH: random(this.size * 0.3, this.size * 0.6)
      });
    }
  }

  update() {
    this.x += this.speed;
    // 如果雲朵移出畫面左側，則將其重置到畫面右側
    if (this.x > width + this.size * 0.5) {
      this.x = -this.size * 0.5;
      this.y = random(height * 0.1, height * 0.4); // 重新隨機Y位置
      this.size = random(60, 150); // 重新隨機大小
      this.speed = random(0.3, 1.2); // 重新隨機速度
    }
  }

  display() {
    push();
    translate(this.x, this.y);
    
    // 根據白天或黑夜調整雲朵顏色
    let cloudColor = isNight ? color(100, 110, 130, 150) : color(255, 255, 255, 200);
    fill(cloudColor);
    noStroke();

    for (let part of this.parts) {
      ellipse(part.offsetX, part.offsetY, part.partW, part.partH);
    }
    pop();
  }
}
