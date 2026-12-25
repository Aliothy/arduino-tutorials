import qrcode

img = qrcode.make("https://aliothy.github.io/arduino-tutorials/")
img.save("arduino-tutorials-qr.png")