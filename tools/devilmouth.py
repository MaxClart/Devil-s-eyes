"""The black of the Devil's open mouth: fills the space between the two rows of fangs in the manga skull. Writes manga-dark.png for tools/devilhead.py"""
import numpy as np, cv2
from PIL import Image
R='E:/ArtTools/devil-frames/devilB/'; v=np.asarray(Image.open(R+'manga-.72-11-.25.png').convert('RGB')).astype('float32')
P=[(215,300),(258,342),(284,420),(318,480),(343,532),(352,440),(362,368),(392,440),(425,492),(458,518),(464,388),(500,470),(545,530),(582,582),(625,530),(662,455),(670,536),(705,490),(745,418),(785,480),(806,556),(835,495),(848,455),(862,502),(900,450),(935,355),(985,290),(1040,330),(1075,300),(1010,500),(985,585),(955,640),(945,665),(930,655),(912,690),(900,680),(882,634),(872,690),(868,740),(822,812),(800,760),(764,697),(757,760),(745,800),(714,745),(690,800),(655,850),(634,740),(600,810),(575,850),(560,790),(540,790),(508,735),(480,790),(462,825),(425,735),(405,790),(370,740),(350,765),(305,622),(280,690),(262,715),(238,540),(222,580),(190,505),(150,420),(130,300)]
S=4; m=np.zeros((v.shape[0]*S,v.shape[1]*S),'uint8'); cv2.fillPoly(m,[np.round((np.array(P,'float32')/4+(270,760))*S).astype('int32')],255); m=cv2.resize(m,(v.shape[1],v.shape[0]),interpolation=cv2.INTER_AREA).astype('float32')[...,None]/255
Image.fromarray((v*(1-m)+np.array([12,7,16],'float32')*m).clip(0,255).astype('uint8')).save(R+'manga-dark.png')
