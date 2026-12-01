# 已经转过一个角，再转一次会到哪里？

知道单位圆端点能读出一个角的正弦、余弦。若只知道两个角各自的端点，怎样求它们的和角？困难在于第二个端点原来沿旧坐标轴记录，现在却要沿已经转过的两根轴记录。

绕原点逆时针转 $\alpha$ 后，向右一单位到达 $(\cos\alpha,\sin\alpha)$。原来向上的单位向量和它始终相差正直角；它此时的坐标就是 $(-\sin\alpha,\cos\alpha)$，因为横、纵坐标互换后将新的横坐标变号，能得到同长度的逆时针垂直方向。现在把角 $\beta$ 的端点分解成向右 $\cos\beta$、向上 $\sin\beta$ 两段。整个直角框一起转 $\alpha$，拼接后的位移仍是两段相加（旋转将平行四边形变成平行四边形）。读两坐标就有
$$
\cos(\alpha+\beta)=\cos\alpha\cos\beta-\sin\alpha\sin\beta,\qquad
\sin(\alpha+\beta)=\sin\alpha\cos\beta+\cos\alpha\sin\beta .
$$
**正弦的两项来自两段位移各自的竖直投影。** 若把 $\sin\alpha+\sin\beta$ 当答案，两次各转直角会给 $2$，但终点恰在负横轴，高度为零。

关于横轴作镜面反射，得 $\cos(-\beta)=\cos\beta$，$\sin(-\beta)=-\sin\beta$。把 $-\beta$ 代入和角式即得到差角式。若 $\cos\alpha,\cos\beta,\cos(\alpha+\beta)$ 均非零，两式相除并同除以 $\cos\alpha\cos\beta$ 得
$$\tan(\alpha+\beta)=\frac{\tan\alpha+\tan\beta}{1-\tan\alpha\tan\beta}.$$
例如 $\alpha=\beta=\pi/4$ 时分母为零，表示最后一根杆竖直，此时正切没有定义。

取相同的两个角，$\sin2u=2\sin u\cos u$，$\cos2u=\cos^2u-\sin^2u=2\cos^2u-1=1-2\sin^2u$。倒过来，$\sin^2(u/2)=(1-\cos u)/2$，$\cos^2(u/2)=(1+\cos u)/2$。**平方只能定出绝对值。** $\sin(-\pi/4)$ 与 $\sin(\pi/4)$ 的平方相同，恢复符号要看半角所在象限。用对半剖开的等边三角形取得 $\cos(\pi/3)=1/2$ 和 $\sin(\pi/3)=\sqrt3/2$，用等腰直角三角形取得 $\cos(\pi/4)=\sin(\pi/4)=\sqrt2/2$，现在可独立算出 $\cos(\pi/12)=(\sqrt6+\sqrt2)/4$。换个方向用这些公式，还能把[两个不同频率的正弦合为乘积](../../../../chapters/oly-functions/trig-id.md)。
