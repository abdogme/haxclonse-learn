
let intervalId: number | null = null;

self.onmessage = (e) => {
    if (e.data === 'start') {
        if (intervalId) clearInterval(intervalId);
        intervalId = self.setInterval(() => {
            self.postMessage('tick');
        }, 1000 / 60);
    } else if (e.data === 'stop') {
        if (intervalId) clearInterval(intervalId);
        intervalId = null;
    }
};
// azna worker, need to be changed in the future