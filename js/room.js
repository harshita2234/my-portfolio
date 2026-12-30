// One landscape design. In a smaller window the whole room is shown smaller, not laid out again.
{
  const room = document.getElementById('room');
  const fit = () => { const W = innerWidth, H = innerHeight, w = Math.max(1440, W), k = W / w, h = Math.min(H / k, w * 0.75); Object.assign(room.style, { width: w + 'px', height: h + 'px', top: Math.max(0, (H - h * k) / 2) + 'px', transform: k < 1 ? `scale(${k})` : 'none' }); };
  addEventListener('resize', fit); fit();
}
