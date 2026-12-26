# the closest packing of many boxes: each goes where it leaves least beside it (maximal rectangles)
def fit(sz,W,H):
    free=[(0,0,W,H)]; pos={}; left=dict(sz)
    for n in sorted(sz,key=lambda n:(-max(sz[n]),-min(sz[n]))):
        w,h=sz[n]; best=min(((min(fw-w,fh-h),max(fw-w,fh-h),x,y) for x,y,fw,fh in free if fw>=w and fh>=h),default=None)
        if best is None: return None
        x,y=best[2:]; pos[n]=(x,y); new=[]
        for a,b,c,d in free:
            if x>=a+c or x+w<=a or y>=b+d or y+h<=b: new.append((a,b,c,d)); continue
            if x>a: new.append((a,b,x-a,d))
            if x+w<a+c: new.append((x+w,b,a+c-x-w,d))
            if y>b: new.append((a,b,c,y-b))
            if y+h<b+d: new.append((a,y+h,c,b+d-y-h))
        free=[r for i,r in enumerate(new) if not any(i!=j and q[0]<=r[0] and q[1]<=r[1] and q[0]+q[2]>=r[0]+r[2] and q[1]+q[3]>=r[1]+r[3] and (q!=r or j<i) for j,q in enumerate(new))]
    return pos
