import numpy as np,trimesh,glob
from PIL import Image
from scipy.ndimage import gaussian_filter1d,gaussian_filter
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals
im=Image.open('public/hero.webp').convert('RGB')
im.save('/tmp/mk.jpg',quality=90)
a=np.asarray(im).astype(float);w=im.width
N=240
t=np.arange(N)*np.pi*2/N
def sample(r):
 return np.clip(((.5+.5*r*np.cos(t))*w).astype(int),0,w-1),np.clip(((.5-.5*r*np.sin(t))*w).astype(int),0,w-1)
r=np.linspace(.85,1.02,120)[:,None]
x,y=sample(r)
edge=gaussian_filter1d((r*(a[y,x].max(2)>55)).max(0),1).clip(.94,1)-.008
lum=gaussian_filter(a.mean(2),4)
verts=[];uv=[];faces=[]
for i,u in enumerate([*np.linspace(.001,1,86),.992,.96,.89,.001]):
 x,y=sample(u*edge)
 z=.018+.087*np.exp(-((u-.9)/.083)**2)+lum[y,x]/6800+.005*np.sin(9*t+u*30)
 if i>=86:z=[-.015,-.05,-.065,-.065][i-86]+0*t
 verts.extend(zip(u*edge*np.cos(t),u*edge*np.sin(t),z))
 uv.extend(zip(x/w,1-y/w))
 if i:
  for j in range(N):
   k=i*N+j;l=i*N+(j+1)%N
   faces.extend([[k-N,k,l],[l,l-N,k-N]])
mesh=trimesh.Trimesh(verts,faces,visual=TextureVisuals(uv=np.array(uv),material=PBRMaterial(baseColorTexture=Image.open('/tmp/mk.jpg'),roughnessFactor=.84,metallicFactor=0)),process=False)
mesh.export('public/pizza.glb',include_normals=True)
