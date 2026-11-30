let plane;

function preload() {
    plane = createSprite(100, 200);
    plane.addImage('plane', loadImage('../../images/stage0-plane.jpg'));
}

function setup() {
    createCanvas(1200, 780);
}

function draw() {
    background(83);
    if (keyIsDown(LEFT_ARROW)) {
        plane.setVelocity(-2, 0);
    } else if (keyIsDown(RIGHT_ARROW)) {
        plane.setVelocity(2, 0);
    } else if (keyIsDown(UP_ARROW)) {
        plane.setVelocity(0, -2);
    } else if (keyIsDown(DOWN_ARROW)) {
        plane.setVelocity(0, 2);
    } else {
        plane.setVelocity(0, 0);
    }
 drawSprites();
}


