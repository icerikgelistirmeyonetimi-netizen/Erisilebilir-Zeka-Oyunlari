import json,sys,base64,io,os
from PIL import Image
K=[Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB').crop((160,70,830,760)) for b in json.load(open('ref/%s.json'%sys.argv[1]))]; w,h=480,494
C=Image.new('RGB',(4*w,3*h)); [C.paste(k.resize((w,h),Image.LANCZOS),(i%4*w,i//4*h)) for i,k in enumerate(K)]; C.save('ref/%s.png'%sys.argv[1]); os.remove('ref/%s.json'%sys.argv[1])
