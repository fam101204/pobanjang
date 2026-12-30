'use strict';
const progression = (() => {
  const rankData = [
    [0, '훈련병', 'Recruit'], [10, '부포수', 'Assistant Gunner'],
    [50, '포수', 'Gunner'], [100, '분대장', 'Squad Leader'],
    [500, '소대장', 'Platoon Leader'], [1000, '중대장', 'Company Commander'],
    [5000, '대대장', 'Battalion Commander'], [10000, '사단장', 'Division Commander']
  ];
  const badgeData = [
    [0, '브론즈', 'Bronze'], [30, '실버', 'Silver'], [50, '골드', 'Gold'],
    [70, '플래티넘', 'Platinum'], [80, '다이아', 'Diamond']
  ];
  const en = gameLanguage === 'en';
  function entries(data, family) {
    return data.map(([min, ko, english], index) => ({
      min, name: en ? english : ko, src: 'art-progress-' + family + '-' + index + '.png'
    }));
  }
  const ranks = entries(rankData, 'rank'), badges = entries(badgeData, 'badge');
  const tier = (list, value) => list.reduce((chosen, item) => value >= item.min ? item : chosen, list[0]);
  function profile(scores) {
    let games = 0, xp = 0;
    for (const {wins, losses, draws} of scores) {
      const finished = wins + losses + draws;
      games += finished;
      xp += finished * 30 + wins * 20;
    }
    return {games, xp, rank: tier(ranks, games)};
  }
  function standing({wins, losses, draws}) {
    const played = wins + losses + draws;
    if (!played) return {badge:null, rate:'—'};
    const percent = wins * 100 / played, badge = tier(badges, percent);
    // A rounded display must not imply promotion before the threshold.
    const rounded = Math.round(percent);
    return {badge, rate:(tier(badges, rounded) === badge ? rounded : Math.floor(percent)) + '%'};
  }
  const image = item => '<img src="' + item.src + '" alt="">';
  function guide({games, xp, rank}) {
    const group = (items, label, value) => '<h3>' + label + '</h3><ul class="progressGrid">' +
      items.map(item => '<li' + (item === rank ? ' class="currentRank"' : '') + '>' +
        image(item) + '<span><b>' + item.name + '</b><small>' + value(item) + '</small></span></li>').join('') + '</ul>';
    return '<section class="progressGuide"><h3>' + (en ? 'My AI record' : '내 AI 대전 기록') + '</h3><div class="profileSummary">' + image(rank) +
      '<strong>' + rank.name + '</strong><span>' + games.toLocaleString(en?'en-US':'ko-KR') + (en ? ' matches' : '판') + ' · ' + xp.toLocaleString(en?'en-US':'ko-KR') + ' XP</span></div>' +
      '<details><summary>' + (en ? 'Match ranks and win-rate badges' : '경기 수 계급 · 승률 배지 보기') + '</summary>' +
      group(ranks, en ? 'Completed AI matches' : '누적 AI 경기 수', item => item.min.toLocaleString(en?'en-US':'ko-KR') + (en ? ' matches' : '판')) +
      group(badges, en ? 'Win-rate badges' : '승률 배지', item => item.min === 0 ? (en ? 'Below 30%' : '30% 미만') : item.min + (en ? '% and up' : '% 이상')) +
      '<p>' + (en ? 'Your badge uses the win rate for the selected AI mode and player count.' : '승률 배지는 선택한 AI 대전 모드와 인원수의 전적으로 정해져요.') + '</p></details></section>';
  }
  return {profile, standing, guide};
})();
