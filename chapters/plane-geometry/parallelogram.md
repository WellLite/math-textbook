# 平行四边形：四根木条围出的框架能保住什么？

让纸上的 $A,B,C,D$ 依次连成一个凸四边形。如果 $AB\parallel DC$ 且 $AD\parallel BC$，我们称它为平行四边形。这只说了方向，为什么工匠却敢把对边裁成相同长度？

**连一条对角线，就能把相隔很远的两条边放进一对可以比较的三角形**。我们手上已有把角搬过来的方法，还缺一个能容下这些角的三角形。连 $AC$，便把框架分成 $\triangle ABC$ 和 $\triangle CDA$。$AC$ 是截线，两对平行各给一对相等的内错角，而 $AC$ 又是共同边。[角边角](congruence.md)使两半重合，于是 $AB=CD$，$BC=DA$，对应的两个整角也相等；另两个整角由同样的角相加得到相等。

现在再连 $BD$，设两对角线交于 $M$。在 $\triangle ABM$ 和 $\triangle CDM$ 中，$AB=CD$，沿两条截线又各能找到一对等角，因此它们全等。读出 $AM=CM$ 和 $BM=DM$。也就是说，框架的四个角可以被推斜，但两条对角线的交点仍然同时是它们的中点。

反过来，若只能用卷尺，没法量平行，怎样检验？在一个凸四边形内，若 $AM=CM$ 且 $BM=DM$，刚才的两个小三角形有两边相等，夹角还是对顶角，于是全等。对应角给出 $AB\parallel CD$。再比较 $\triangle ADM$ 与 $\triangle CBM$，得到 $AD\parallel BC$。这个判据的两个“一半”都得检查：风筝形四边形的一条对角线也可能把另一条一分为二。

还有更短的检验。若已知一组对边 $AB$ 和 $CD$ 同时平行且等长，沿 $AC$ 就能用边角边证明两半全等，继而推出另一组边平行。若是两组对边分别等长，则换用边边边完成同一件事。你用哪一种，只取决于此刻手里量得到哪些数据。

具体写出末尾的两种判定。若 $AB\parallel CD$ 且 $AB=CD$，在 $\triangle BAC,\triangle DCA$ 中，$\angle BAC=\angle DCA$、$AC$ 公共，故由边角边全等。若只知 $AB=CD,\ BC=DA$，同样两块三角形改由边边边全等。两种情形都读出 $\angle BCA=\angle DAC$，由[内错角相等的逆向判定](parallel-angles.md)得 $BC\parallel DA$；第二种情形再用 $\angle BAC=\angle DCA$ 得 $AB\parallel CD$。
