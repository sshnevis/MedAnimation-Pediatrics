// DOM-facing UI for the shared animation shell.
// Episode content is supplied by scenario data; this module contains no episode logic.

export function createUI(charById, scenario) {
  return {
    showSubtitle(speakerId, text) {
      const box = document.getElementById('subtitleBox');
      const subtitle = document.getElementById('subtitle');
      if (!text) {
        box.classList.remove('on');
        return;
      }
      const definition = charById[speakerId];
      box.dataset.speaker = speakerId;
      const speakerMeta = scenario.speakers && scenario.speakers[speakerId];
      subtitle.style.background =
        (speakerMeta && speakerMeta.subtitleColor) ||
        (definition && definition.subtitleColor) || '';
      subtitle.textContent = text;
      box.classList.add('on');
    },

    showEndCard() {
      // The timeline controls the end-card opacity; this method is its stable UI hook.
    },

    showCard(kind, config) {
      document.querySelectorAll('.fx-card').forEach((element) => element.classList.remove('on'));
      if (!kind) return;
      const element = document.getElementById(kind + 'Card');
      if (!element) return;

      if (kind === 'danger' && config) {
        element.querySelector('#dangerTitle').textContent = config.title;
        element.querySelector('#dangerNote').textContent = config.note || '';
        const list = element.querySelector('#dangerItems');
        list.innerHTML = '';
        config.items.forEach((item) => {
          const li = document.createElement('li');
          const icon = document.createElement('span');
          icon.className = 'ic';
          icon.textContent = item.icon;
          li.append(icon, document.createTextNode(item.text));
          list.appendChild(li);
        });
      } else if (kind === 'infant' && config) {
        element.querySelector('.fx-card-inner.infant').classList.toggle('crossed-out', Boolean(config.crossedOut));
        element.querySelector('#infantIcon').textContent = config.icon || '👶';
        element.querySelector('#infantTitle').textContent = config.title;
        element.querySelector('#infantText').textContent = config.text;
      } else if (kind === 'dose' && config) {
        element.querySelector('#doseText').textContent = config.text;
      } else if (kind === 'methods' && config) {
        element.querySelector('#methodsTitle').textContent = config.title;
        const columns = element.querySelector('#methodsCols');
        columns.innerHTML = '';
        (config.columns || []).forEach((column) => {
          const div = document.createElement('div');
          div.className = 'method-col' + (column.recommended ? ' recommended' : '');
          div.innerHTML =
            '<div class="method-icon">' + column.icon + '</div>' +
            '<div class="method-name">' + column.title + '</div>' +
            '<div class="method-text">' + (column.text || '') + '</div>' +
            (column.recommended ? '<div class="method-badge">پیشنهاد دکتر</div>' : '');
          columns.appendChild(div);
        });
      } else if (kind === 'forbidden' && config) {
        element.querySelector('#forbiddenTitle').textContent = config.title;
        const list = element.querySelector('#forbiddenItems');
        list.innerHTML = '';
        (config.items || []).forEach((item) => {
          const li = document.createElement('li');
          const icon = document.createElement('span');
          icon.className = 'ic';
          icon.textContent = item.icon;
          li.append(icon, document.createTextNode(item.text));
          list.appendChild(li);
        });
        const note = element.querySelector('#forbiddenNote');
        if (note) note.textContent = config.note || '';
      } else if (kind === 'timeline' && config) {
        element.querySelector('#timelineTitle').textContent = config.title;
        const stages = element.querySelector('#timelineStages');
        stages.innerHTML = '';
        (config.stages || []).forEach((stage) => {
          const div = document.createElement('div');
          div.className = 'timeline-stage' + (stage.grayed ? ' grayed' : '');
          div.innerHTML =
            '<div class="stage-icon">' + stage.icon + '</div>' +
            '<div class="stage-title">' + stage.title + '</div>' +
            '<div class="stage-text">' + (stage.text || '') + '</div>' +
            (stage.badge ? '<div class="stage-badge">' + stage.badge + '</div>' : '');
          stages.appendChild(div);
        });
      }
      element.classList.add('on');
    },

    revealCardItem(index) {
      const item = document.querySelectorAll('#dangerItems li')[index];
      if (item) item.classList.add('shown');
    },

    highlightMethod(index) {
      document.querySelectorAll('#methodsCols .method-col').forEach((column, columnIndex) => {
        column.classList.toggle('highlight', columnIndex === index);
      });
    },

    stampForbiddenItem(index) {
      document.querySelectorAll('#forbiddenItems li').forEach((item, itemIndex) => {
        item.classList.toggle('stamped', index !== -1 && itemIndex <= index);
      });
    },

    revealTimelineStage(index) {
      document.querySelectorAll('#timelineStages .timeline-stage').forEach((stage, stageIndex) => {
        stage.classList.toggle('on', index !== -1 && stageIndex <= index);
      });
    },

    revealEndItem(index) {
      document.querySelectorAll('#endItems li').forEach((item, itemIndex) => {
        item.style.visibility = index !== -1 && itemIndex <= index ? 'visible' : 'hidden';
      });
    },
  };
}
