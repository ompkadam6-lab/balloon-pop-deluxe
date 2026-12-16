import math
import struct
import zlib


SKY = (86, 204, 242)
RED = (255, 89, 94)
SCALE = 2


def inside_rounded_square(x, y, radius=0.2):
    dx = max(abs(x - 0.5) - (0.5 - radius), 0)
    dy = max(abs(y - 0.5) - (0.5 - radius), 0)
    return dx * dx + dy * dy <= radius * radius


def inside_ellipse(x, y, cx, cy, rx, ry):
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1


def inside_triangle(x, y, first, second, third):
    denominator = ((second[1] - third[1]) * (first[0] - third[0])
                   + (third[0] - second[0]) * (first[1] - third[1]))
    a = ((second[1] - third[1]) * (x - third[0])
         + (third[0] - second[0]) * (y - third[1])) / denominator
    b = ((third[1] - first[1]) * (x - third[0])
         + (first[0] - third[0]) * (y - third[1])) / denominator
    return a >= 0 and b >= 0 and a + b <= 1


def distance_to_segment(x, y, first, second):
    dx = second[0] - first[0]
    dy = second[1] - first[1]
    length_squared = dx * dx + dy * dy
    amount = max(0, min(1, ((x - first[0]) * dx + (y - first[1]) * dy) / length_squared))
    return math.hypot(x - first[0] - amount * dx, y - first[1] - amount * dy)


def sample_icon(x, y):
    if not inside_rounded_square(x, y):
        return (*SKY, 255)

    color = SKY
    body = inside_ellipse(x, y, 0.5, 0.405, 0.29, 0.30)
    tip = inside_triangle(x, y, (0.405, 0.59), (0.595, 0.59), (0.5, 0.765))
    if body or tip:
        shine = max(0, 1 - abs(x - 0.39) / 0.18) * max(0, 1 - abs(y - 0.34) / 0.34)
        shade = 0.82 + 0.18 * (1 - y) + 0.15 * shine
        color = tuple(min(255, int(channel * shade)) for channel in RED)

    if inside_triangle(x, y, (0.47, 0.72), (0.53, 0.72), (0.5, 0.785)):
        color = (232, 65, 75)

    if distance_to_segment(x, y, (0.5, 0.775), (0.47, 0.865)) < 0.006:
        color = (255, 255, 255)
    if distance_to_segment(x, y, (0.47, 0.865), (0.53, 0.96)) < 0.006:
        color = (255, 255, 255)

    highlight_x = (x - 0.365) * 0.94 + (y - 0.29) * 0.34
    highlight_y = -(x - 0.365) * 0.34 + (y - 0.29) * 0.94
    if (highlight_x / 0.045) ** 2 + (highlight_y / 0.115) ** 2 <= 1 and body:
        color = (255, 255, 255)
    if inside_ellipse(x, y, 0.425, 0.43, 0.018, 0.025) and body:
        color = (255, 255, 255)

    return (*color, 255)


def png_chunk(chunk_type, data):
    payload = chunk_type + data
    return struct.pack('!I', len(data)) + payload + struct.pack('!I', zlib.crc32(payload) & 0xFFFFFFFF)


def write_icon(filename, size):
    output = bytearray()
    samples = SCALE * SCALE
    for y in range(size):
        output.append(0)
        for x in range(size):
            totals = [0, 0, 0, 0]
            for sample_y in range(SCALE):
                for sample_x in range(SCALE):
                    point_x = (x + (sample_x + 0.5) / SCALE) / size
                    point_y = (y + (sample_y + 0.5) / SCALE) / size
                    pixel = sample_icon(point_x, point_y)
                    for channel in range(4):
                        totals[channel] += pixel[channel]
            output.extend(value // samples for value in totals)

    header = struct.pack('!2I5B', size, size, 8, 6, 0, 0, 0)
    png = (b'\x89PNG\r\n\x1a\n'
           + png_chunk(b'IHDR', header)
           + png_chunk(b'IDAT', zlib.compress(output, 9))
           + png_chunk(b'IEND', b''))
    with open(filename, 'wb') as icon_file:
        icon_file.write(png)


if __name__ == '__main__':
    write_icon('icon-180.png', 180)
    write_icon('icon-192.png', 192)
    write_icon('icon-512.png', 512)