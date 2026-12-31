import json,sys
ev=json.load(open('events.json')); ID=ev['T']['ids']
out=[]
for a in sys.argv[1:]:
    if '+' in a: i,o=a.split('+'); out.append(round(ID[i][0]+float(o),2))
    else: out.append(round(ID[a][0],2) if a in ID else float(a))
print(' '.join(str(x) for x in out))
