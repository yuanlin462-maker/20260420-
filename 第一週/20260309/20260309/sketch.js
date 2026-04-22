function setup() {
  //createCanvas(400, 400);
  createCanvas(windowWidth, windowHeight)
  //background(220);
  colorMode(HSB)
  background(60,20,80);
}

function draw() { 
  //background(220);
  //background(255,255,0)
  //background(255,0,255,127)
  //background("#ffd60a")
  //background("#caf0f8");
  //fill(0,mouseX%255,mouseY255);
  //background(60,40,100);
  fill(mouseX%360,50,50)
  stroke(360,50,50)
  //noStroke();
  c_width=100;
  c_height=100;
  for(let i=0;i<width;i=i+c_width){
    h=map(i,0,width,0,360);
    for(let j=0;j<height;j=j+c_height){
      ellipse(i,j,c_width,c_height);
    }
  }   
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);  
}
