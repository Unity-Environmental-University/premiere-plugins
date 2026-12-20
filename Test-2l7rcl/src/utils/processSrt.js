const timecode = /^\s*\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/;

export function processSrt(srtText) {
    const lines = srtText.replace(/^\uFEFF/, "").split(/\r\n?|\n/);
    return lines.filter((line, index) => {
        if (!line.trim() || timecode.test(line)) return false;
        // A number in the cue text can be the entire subtitle.
        const sequenceNumber = /^\d+$/.test(line.trim()) && timecode.test(lines[index + 1] || "");
        return !sequenceNumber;
    }).join("\n").trim();
}

export function transcriptNames(files, entries = []) {
    const taken = new Set(entries.map(entry => entry.name.toLowerCase()));
    return files.map(file => {
        const base = file.name.replace(/\.srt$/i, "").replace(/\.mp4$/i, "");
        let name = `${base}.txt`;
        for (let suffix = 2; taken.has(name.toLowerCase()); suffix += 1) {
            name = `${base} (${suffix}).txt`;
        }
        taken.add(name.toLowerCase());
        return name;
    });
}
