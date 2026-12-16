import json,sys,base64,io,os
from PIL import Image
K=[Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB').crop((0,60,1366,620)) for b in json.load(open('ref/%s.json'%sys.argv[1]))]; w,h=683,280
C=Image.new('RGB',(3*w,4*h)); [C.paste(k.resize((w,h),Image.LANCZOS),(i%3*w,i//3*h)) for i,k in enumerate(K)]; C.save('ref/%s.png'%sys.argv[1]); os.remove('ref/%s.json'%sys.argv[1])
