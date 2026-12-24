const live = sessions.filter((session) => session.expiresAt < Date.now());
