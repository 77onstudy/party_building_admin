<template>
    <div class="ImgLoad" :style="{ height: ani1.height + 'rem', width: ani1.width + 'rem' }">
        <div class="inborder">
            <transition name="ani1">
                <div v-if="!src" class="icon_add_box noSelect" @click="chooseFile">
                    <div class="icon_add"></div>
                    <div class="text noSelect">点击或将图片拖拽至此处上传</div>
                    <VividClick />
                </div>
            </transition>
            <transition name="ani1">
                <div class="imgBox" v-if="src" @click="chooseFile">
                    <img class="noSelect" draggable="false" @mouseenter="mouseenter" @mouseleave="mouseleave" ref="img"
                        :src="src" alt="" :style="{ opacity: ani1.alph1 }">
                    <div class="loading noSelect" @click.stop v-if="loadOX">
                        <div class="cir" :style="{ border: `solid ${ani1.r}px rgba(0,0,0,.3)` }"></div>
                        <div class="text" :style="{ opacity: ani1.alph }">
                            上 传 中
                        </div>
                    </div>
                    <transition name="ani1">
                        <div class="tip noSelect" v-if="tipOX">
                            点击或拖拽更换图片
                        </div>
                    </transition>
                </div>
            </transition>
        </div>
    </div>
</template>
<!-- 父元素要有relative -->
<script>
import getAssetsFile from "@/utils/pub-use";
import { uploadFile } from "@/api/file.ts"
export default {
    name: 'ImgLoad',
    props: {
        src_from: {
            required: false,
            type: String,
            default: '',
        },
    },
    emits: ['passvar'],
    data() {
        return {
            src: this.src_from ? import.meta.env.VITE_APP_SERVER_URL + this.src_from : '',
            loadOX: false,
            tipOX: false,
            ani1: {
                r: 400,
                alph: .64,
                alph1: .4,
                width: 32,
                height: 20,
            }
        }
    },
    methods: {
        passFile(file) {
            let blob = window.URL.createObjectURL(file)
            this.src = blob
            // 模拟上传
            this.loadOX = true
            this.tipOX = false
            this.ani1.r = 400
            this.ani1.alph = .64
            this.ani1.alph1 = .4
            this.ani1.width = 32
            this.ani1.height = 20

            let formData = new FormData();
            let newFile = new window.File([file], file.name.slice(0, 9), { type: file.type })
            formData.append('file', newFile)
            uploadFile(formData).then(v => {
                //console.log(v)
                if (v.code == 0) {
                    this.$emit('passvar', '/d/' + v.data)
                    let image = new Image()
                    image.src = import.meta.env.VITE_APP_SERVER_URL + '/d/' + v.data
                    image.onload = () => {
                        this.src = import.meta.env.VITE_APP_SERVER_URL + '/d/' + v.data
                    }
                    this.ani1.r = 0
                    this.ani1.alph = 0
                    this.ani1.alph1 = 1

                    let per = (this.$refs.img.naturalWidth / this.$refs.img.naturalHeight)
                    this.ani1.height = 23
                    this.ani1.width = this.ani1.height * per
                    setTimeout(() => {
                        this.loadOX = false
                    }, 400);
                }
            })
        },
        mouseenter() {
            this.tipOX = true
        },
        mouseleave() {
            this.tipOX = false
        },
        chooseFile() {
            let input = document.createElement('input')
            input.setAttribute('type', 'file')
            input.setAttribute('accept', "image/jpg,image/png,image/gif,image/jpeg,")
            input.click()
            input.onchange = (e) => {
                //console.log('e.target:  ', e.target)
                let file = e.target.files[0]
                let blob = window.URL.createObjectURL(file)
                //console.log(blob)
                this.src = blob
                // 模拟上传
                this.loadOX = true
                this.tipOX = false
                this.ani1.r = 400
                this.ani1.alph = .64
                this.ani1.alph1 = .4
                this.ani1.width = 32
                this.ani1.height = 20

                let formData = new FormData();
                formData.append('file', file)
                //console.log(formData, file)
                uploadFile(formData).then(v => {
                    //console.log(v)
                    if (v.code == 0) {
                        //console.log(this.$emit, this.$emit('passvar'))
                        this.$emit('passvar', '/d/' + v.data)

                        let image = new Image()
                        image.src = import.meta.env.VITE_APP_SERVER_URL + '/d/' + v.data
                        image.onload = () => {
                            this.src = import.meta.env.VITE_APP_SERVER_URL + '/d/' + v.data

                        }
                        this.ani1.r = 0
                        this.ani1.alph = 0
                        this.ani1.alph1 = 1

                        let per = (this.$refs.img.naturalWidth / this.$refs.img.naturalHeight)
                        this.ani1.height = 23
                        this.ani1.width = this.ani1.height * per
                        setTimeout(() => {
                            this.loadOX = false
                        }, 400);
                    }
                })
            }
        }
    },
    mounted() {
        if (this.src_from) {
            this.ani1 = {
                r: 0,
                alph: 0,
                alph1: 1,
            }
            let per = (this.$refs.img.naturalWidth / this.$refs.img.naturalHeight)
            this.ani1.height = 23
            this.ani1.width = this.ani1.height * per
        }
    }
};
</script>

<style scoped>
.ImgLoad {
    flex-shrink: 0;
    position: relative;
    width: 400px;
    height: 240px;
    cursor: pointer;
    /* background-color: rgba(200,200,200,.2); */
    box-shadow: 0px 0px 3px rgba(0, 0, 0, 0.09);
    transition: .34s;
    overflow: hidden;
}

.ImgLoad::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border: 8px dashed rgba(159, 159, 159, 0.707);
    border-radius: 6px;
    /* z-index: -1; */
    background-color: rgba(255, 255, 255, 1);
}

.inborder {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border: 2px solid transparent;
    background-color: rgba(255, 255, 255, 1);
    background-clip: padding-box;
    border-radius: 6px;
    overflow: hidden;
}

.inborder::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(255, 255, 255, 1);
}

.inborder:hover::before {
    background-color: rgba(0, 0, 0, .05);
}

.icon_add_box {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.icon_add {
    height: 50px;
    width: 50px;
    background: url('@/assets/homepage/add.svg') center center / 90% no-repeat;
}

.icon_add_box>.text {
    bottom: 6px;
    right: 6px;
    font-size: 22px;
    margin-top: 14px;
    color: rgba(199, 36, 47, 0.64);
}

.imgBox {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    overflow: hidden;
}

.imgBox>img {
    height: 100%;
    width: 100%;
    object-fit: cover;

    /* opacity: 0.4; */
    transition: 1s;
}

.loading {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
}

.cir {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    height: 800px;
    width: 800px;
    border-radius: 50%;
    /* border: solid 400px rgba(0, 0, 0, 0.3); */
    transition: .8s;
    /* background-color: rgba(0, 0, 0, .3); */
}

.loading>.text {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: white;
    font-size: 22px;
    /* opacity: .64; */
    user-select: none;
    transition: .4s;
}

.imgBox>.tip {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: rgba(255, 255, 255, 0.84);
    font-size: 20px;
    color: rgba(199, 36, 47, 0.9);
    pointer-events: none;
    white-space: nowrap;
}</style>