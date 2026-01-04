// "Every great game begins with a single scene. Let's make this one unforgettable!"
export class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    create() {
        // Create game objects
        this.score = 0;
        this.add.image(0, 0, 'background').setOrigin(0,0);
        this.basket = this.physics.add.image(this.scale.width / 2, 630, 'basket');
        
        this.basket.body.setAllowGravity(false).setCollideWorldBounds(true);
        this.basketGlow = this.basket.postFX.addGlow(0xffffff,3,0);

        this.cursorKeys = this.input.keyboard.createCursorKeys();
        this.candyFrames = this.textures.get('candy').getFrameNames();
        this.candyGroup = this.physics.add.group([]);
        this.time.addEvent({
            delay: 1000,
            loop: true,
            callback: this.randomCandy,
            callbackScope: this,
        });

        this.physics.add.overlap(this.basket, this.candyGroup, this.handleBasketCandyCollission, null, this);

        const scorePrefix = this.add.text(10,10,'Score: ', {
            fontSize: '40px',
            color: '#043D8C',
            stroke: '#FFFFFF',
            strokeThickness: 4
        });

        this.scoreText = this.add.text(scorePrefix.x + scorePrefix.width,10,'0', {
            fontSize: '40px',
            color: '#043D8C',
            stroke: '#FFFFFF',
            strokeThickness: 4
        });

        this.timerText = this.add.text(this.scale.width - 80, 10, '30',{
            fontSize: '60px',
            color: '#043D8C',
            stroke: '#FFFFFF',
            strokeThickness: 4,
        });
        this.gameIsOver = false;
        this.timedEvent = this.time.delayedCall(5 * 1000, this.handleGameOver, [], this);
        this.cameras.main.fadeIn(500);
    }

    update(){
        if(this.gameIsOver){
            this.basket.setVelocityX(0);
            return;
        }
        this.timerText.setText(Math.round(this.timedEvent.getRemainingSeconds()).toString(10))
        if(this.cursorKeys.left.isDown){
            this.basket.setVelocityX(-350);
        } else if (this.cursorKeys.right.isDown){
            this.basket.setVelocityX(+350);
        } else {
            this.basket.setVelocityX(0);
        }
        this.candyGroup.getChildren().forEach((child) => {
            if(!child.active){
                return;
            }
            if (child.y > this.scale.height + 10){
                child.setActive(false).setVisible(false);
            }
        })
    }

    randomCandy(){
        const candyFrame = Phaser.Utils.Array.GetRandom(this.candyFrames);
        const candy = this.candyGroup.getFirstDead(true,Phaser.Math.RND.between(50, this.scale.width -50),-20,'candy');
        candy
            .setScale(0.5)
            .setActive(true)
            .setVisible(true)
            .setVelocity(0)
            .setFrame(Phaser.Utils.Array.GetRandom(this.candyFrames))
            .enableBody();
        // this.physics.add.image(Phaser.Math.RND.between(50, this.scale.width -50),-20,'candy',Phaser.Utils.Array.GetRandom(this.candyFrames)).setScale(0.5);
        console.log(this.candyGroup.getChildren.length);
    }

    handleBasketCandyCollission(basket, candy){
        if(this.gameIsOver){
            return;
        }
        candy.disableBody(true,true);
        this.score +=10;
        this.scoreText.setText(this.score.toString(10));
        console.log(this.score);
        this.sound.play('pop',{
            volume: 0.5,
        })
    }

    handleGameOver(){
        this.gameIsOver = true;

        this.cameras.main.fadeOut(500);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, ()=>{
            this.scene.start('GameOverScene',{
                score: this.score
            });   
        });    
    }

}
