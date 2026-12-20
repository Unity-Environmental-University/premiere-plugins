import assert from 'node:assert/strict';
import { test } from 'node:test';
import { processSrt, transcriptNames } from '../utils/processSrt.js';

const files = (...names) => names.map(name => ({ name }));

test('preserves numeric captions while discarding cue numbers and timestamps', () => {
    const subtitles = [
        '\uFEFF1', '00:00:00,000 --> 00:00:01,000', '2026', '',
        '2', '00:00:01.000 --> 00:00:03.000', 'Number of samples', '42',
    ];
    for (const newline of ['\n', '\r\n', '\r']) {
        assert.equal(processSrt(subtitles.join(newline)), '2026\nNumber of samples\n42');
    }
});

test('reserves a separate output for each selected file before concurrent writes', () => {
    const selected = files('Lecture.mp4.srt', 'Lecture.srt', 'LECTURE.SRT', 'Other.srt');
    assert.deepEqual(transcriptNames(selected), [
        'Lecture.txt', 'Lecture (2).txt', 'LECTURE (3).txt', 'Other.txt',
    ]);
});

test('does not reuse an existing transcript or a numbered sibling', () => {
    const existing = files('Lecture.txt', 'Lecture (2).TXT');
    assert.deepEqual(transcriptNames(files('Lecture.srt', 'Lecture.mp4.srt'), existing),
        ['Lecture (3).txt', 'Lecture (4).txt']);
});
