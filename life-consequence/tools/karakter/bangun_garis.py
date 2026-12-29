import numpy as np


def garis(a):
    """tinggi garis rambut pada sudut a (0 = depan)"""
    a = (np.asarray(a) + np.pi) % (2 * np.pi) - np.pi
    return np.interp(np.degrees(np.abs(a)), [0, 30, 40, 47, 53, 58, 64, 72, 84, 92, 105, 130, 180], [10.0, 9.9, 9.62, 9.42, 9.18, 8.98, 8.96, 9.16, 9.08, 8.86, 8.6, 8.38, 8.3])
