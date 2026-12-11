import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'test-secret';
const { default: protect } = await import('../middleware/authMiddleware.js');
const { pickEditable, getResumeById, updateResume, deleteResume } = await import('../controllers/resumeController.js');

const mockRes = () => {
    const res = { statusCode: 200, body: null };
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (body) => { res.body = body; return res; };
    return res;
};

const runProtect = async (authorization) => {
    const req = { headers: authorization ? { authorization } : {} };
    const res = mockRes();
    let nextCalled = false;
    await protect(req, res, () => { nextCalled = true; });
    return { res, nextCalled };
};

test('rejects requests without a token', async () => {
    const { res, nextCalled } = await runProtect();
    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.code, 'unauthorized');
});

test('rejects malformed, foreign-signed and expired tokens', async () => {
    for (const header of [
        'Bearer not-a-jwt',
        `Bearer ${jwt.sign({ userId: 'abc' }, 'other-secret')}`,
        `Bearer ${jwt.sign({ userId: 'abc', exp: Math.floor(Date.now() / 1000) - 60 }, 'test-secret')}`,
        'Basic abc',
    ]) {
        const { res, nextCalled } = await runProtect(header);
        assert.equal(nextCalled, false, header);
        assert.equal(res.statusCode, 401, header);
    }
    const expired = await runProtect(`Bearer ${jwt.sign({ userId: 'abc', exp: Math.floor(Date.now() / 1000) - 60 }, 'test-secret')}`);
    assert.match(expired.res.body.message, /expired/);
});

test('password-reset tokens cannot be used as a login', async () => {
    const resetToken = jwt.sign({ userId: '507f1f77bcf86cd799439011', purpose: 'reset' }, 'test-secret', { expiresIn: '15m' });
    const { res, nextCalled } = await runProtect(`Bearer ${resetToken}`);
    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
});

test('clients cannot set owner, _id or timestamps', () => {
    const fields = pickEditable({
        name: 'A', email: 'a@b.co', accentColor: '#112233',
        owner: '507f1f77bcf86cd799439011', _id: 'x', createdAt: 'x', updatedAt: 'x', isAdmin: true,
    });
    assert.deepEqual(fields, { name: 'A', email: 'a@b.co', accentColor: '#112233' });
});

test('malformed resume ids answer 404 without querying', async () => {
    const user = { _id: '507f1f77bcf86cd799439011' };
    for (const handler of [getResumeById, updateResume, deleteResume]) {
        const res = mockRes();
        await handler({ params: { id: 'not-an-id' }, user, body: {} }, res);
        assert.equal(res.statusCode, 404);
    }
});
