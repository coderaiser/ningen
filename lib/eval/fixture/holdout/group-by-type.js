const byType = events.reduce((groups, event) => groups.set(event.type, event), new Map());
