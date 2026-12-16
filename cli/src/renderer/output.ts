import { writeSync } from 'node:fs';

export type WriteFn = (fd: number, buffer: Uint8Array, offset: number, length: number) => number;

function sleepSync(ms: number): void {
	Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/**
 * Writes all of `data` synchronously (it must work inside `exit` handlers). A slow tty can make
 * `writeSync` write only part of the data or throw EAGAIN; both are handled. Gives up after
 * `maxWaitMs` of waiting, so a terminal that has stopped reading cannot hang the process.
 */
export function writeAllSync(
	fd: number,
	data: string,
	write: WriteFn = writeSync,
	sleep: (ms: number) => void = sleepSync,
	maxWaitMs = 2000
): void {
	const buffer = Buffer.from(data, 'utf8');
	let offset = 0;
	let waited = 0;
	while (offset < buffer.length) {
		try {
			offset += write(fd, buffer, offset, buffer.length - offset);
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code !== 'EAGAIN') throw error;
			if (waited >= maxWaitMs)
				throw new Error('terminal ไม่รับข้อมูล (terminal does not accept output)');
			sleep(1);
			waited += 1;
		}
	}
}
